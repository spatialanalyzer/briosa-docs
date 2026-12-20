---
title: Understand MP Command Results
description: Learn how Briosa reports success, failure, uncertain outcomes, and whether a command can be tried again.
---

# Understand MP Command Results

Most applications call Measurement Plan (MP) commands through one of the first-party Briosa client
libraries for .NET, Python, or JavaScript. The client returns the command result
when the operation succeeds and raises a language-appropriate exception when it
does not.

Behind that simple interface, Briosa distinguishes between a command that
succeeded, a command that failed, and a command whose final outcome cannot be
confirmed. That distinction helps your application decide what to show the user
and whether it is safe to try the command again.

## What the Client Libraries Provide

The client libraries handle the gRPC transport details for you. When an MP
command fails, they decode the structured information returned by the Briosa
server and expose it through these client exceptions:

| Client | Exception | Useful Members |
| --- | --- | --- |
| .NET | `BriosaOperationException` | `Kind`, `ExecutionDisposition`, `ReplayGuidance`, `MpExecution` |
| Python | `BriosaOperationError` | `completion_unknown`, `reconciliation_required`, `failure` (with `mp_execution`) |
| JavaScript/TypeScript | `BriosaOperationError` | `completionUnknown`, `reconciliationRequired`, `mpExecution` |

The MP execution details carry the MP state, the MP result code, and the
retrieval of each output when the failure relates to the MP command.

This means an application using a Briosa client does not need to call the
native SpatialAnalyzer (SA) software development kit (SDK), interpret numeric MP result codes, inspect gRPC metadata, or
decode protocol messages itself.

The client libraries do not automatically repeat a failed command. They
preserve the server's outcome and replay guidance so your application can make
that decision safely.

## How Briosa Confirms MP Success

Behind the scenes, the Briosa worker communicates with SpatialAnalyzer through
the native SA SDK COM interface. As part of that internal process, it calls the
SA SDK methods `ExecuteStep` and `GetMPStepResult`. These are not methods that
you call through a Briosa client library.

A successful return from the SA SDK's `ExecuteStep` method means only that the
SDK accepted the execution request. Briosa then calls `GetMPStepResult` to learn
whether the MP command itself succeeded. For the current SpatialAnalyzer target,
MP result code `2` indicates success, and code `4` a partial success.

Check the output retrievals as well as the MP code. If a required getter
fails after a successful step, the command can have completed without
returning usable data.

On Server 0.14.0, `GetRelationshipAssociatedData` makes one narrow exception
when you request `allow_partial_results` for that read. MP code `2` can
return a nonblank type and named individual points with refusals for point
groups, point clouds and objects. Read all five `execution.output_retrievals`
rows. Treat each refused list as unavailable. A retrieved list with no
entries is empty. The strict default still fails on a refused getter, as
does a getter fault in either mode. See the
[relationship read example](/mp-command-catalog/commands/relationship-operations#get-relationship-associated-data).

On Server 0.14.0, `ConstructTcpFixture` can also fail after its MP step
completes. A request with `requested_tcp_fixture` can return an object if
the actual type has an object equivalent. An item-only type such as
`TCP Fixture` makes that request fail with `DATA_LOSS` and
`result-mapping-failed`. A missing type causes `DATA_LOSS` during retrieval
with either encoding. Both report `COMPLETED` and `DO_NOT_REPLAY`. A client can also
reject a successful reply that omits the fixture details and raise a protocol
error. The fixture may already exist after any of these failures. Inspect the
job and never repeat the construction. See
[Use Item References](/docs/releases#use-item-references).

Apply the same rule to every completed operation that changes the job. Never
repeat it to recover a result, even after an upgrade or a
[rollback](/docs/releases#roll-back-without-replaying-work).

## When a Command Partly Succeeds

SpatialAnalyzer reports MP code `4` (`PARTIAL SUCCESS`) when a command did its
work but not its full intended effect, for example a fit that exceeded its
tolerance or a command that processed some, but not all, of the named objects.
Server 0.10.0 and later report it as a success: the call returns its outputs when all of
them are retrieved, the MP execution state is `PartialSuccess` with code `4`,
and the command is **completed**. Do not repeat the call to change its outcome.

Four operations are the exception: for
`construct_point_from_survey_target_center`, `open_sa_file`,
`open_template_file`, and `set_report_options_for_object`, code `4` is an
ordinary MP failure. Their documentation says code `4` leaves the requested
work undone, except that the SA 2024.1.0508.5 documentation doesn't list code
`4` for `open_sa_file` and `open_template_file`. Those two keep the failure
mapping on that target too, because a false success would discard the open
job.

A partial success does not change a method's return type. To see whether a call
fully or partly succeeded, pass the per-call completion observer:

| Client | Observer |
| --- | --- |
| .NET | The `onMpCompletion` parameter, an `Action<MpCompletion>`, before the `CancellationToken` |
| Python | The keyword-only `on_mp_completion` argument |
| JavaScript/TypeScript | `onMpCompletion` in `BriosaCallOptions` |

The client calls the observer once, after it checks the completion and before it
maps the outputs. Every client checks each MP success, whether or not you pass
an observer: a success must report `Succeeded` with code `2` or
`PartialSuccess` with code `4`, and anything else is a protocol error. If
**server retrieval** fails after code `4`, the client receives `DataLoss`
(`OutputRetrievalFailure`, or `SdkCallFaulted` for a getter that threw) and the
observer never runs; the error keeps `PartialSuccess` and code `4` in its MP
execution details, stays **completed**, and says **do not replay**. If the
server returns the outputs and **client mapping** subsequently fails, the
observer has already run. The output retrievals in those details are the
per-output states the server reports, which don't always identify the getter
that failed.

Starting with .NET and Python 0.5.2 and JavaScript/TypeScript 0.5.3, an
exception thrown by your observer reaches you unchanged. The MP command has already completed.
Check its outcome and address the observer error. Do not repeat the command
to recover the outputs.

## When the SDK Raises an Exception

An exception from the SA SDK during an MP sequence does not stop the Briosa
worker. Server 0.10.0 and later report it with the dedicated failure kind
`SdkCallFaulted`, the phase it can prove, and a diagnostic code, without the
exception text:

- **Before `ExecuteStep`**, for example while setting the step or an input, the
  command is **not started** (`sdk-call-faulted-before-execute`). The error
  says **do not replay**, because the SDK just threw; refresh SDK state and
  retry deliberately.
- **During `ExecuteStep` or `GetMPStepResult`**, the **outcome is unknown**
  (`sdk-execute-step-faulted` or `sdk-mp-result-retrieval-faulted`), and the
  error asks you to reconcile before replay.
- **In an output getter after MP success or partial success**, the command is
  **completed** (`sdk-output-getter-faulted`). That output is reported as
  unavailable rather than replaced with a default value, and the other outputs
  are still retrieved. If the worker has to withhold that per-output evidence,
  every output is reported failed.

Server 0.9.2 reported these faults through interim kinds, such as `Internal`
for a fault before `ExecuteStep`; `SdkCallFaulted` replaces them.

The worker stays in service for later commands. An exception that leaves the
worker's SDK thread in an untrustworthy state still stops the worker, and the
command's outcome is then unknown.

## When a Request Fails Validation

Before queuing an MP command, the server checks the request fields that the
operation needs: required fields, non-blank strings, non-empty lists, exact
list lengths, number ranges, supported choices, and required `oneof`
selections. A request that fails validation never reaches SpatialAnalyzer: it
returns `INVALID_ARGUMENT` with status text `The request is invalid.`, failure
kind `VALIDATION`, diagnostic `request-validation-failed`, disposition
**not started**, and replay guidance **do not replay** (correct the request
before sending it again).

From Server 0.10.2, `OperationError.request_validation` (`RequestValidationDetails`)
in the `briosa-operation-error-bin` trailer names the first invalid field
(`field_path`, exact protobuf field names separated by dots, omitting indices
through repeated message fields, such as `point.target_name` or
`objects.object_type`) and the constraint it failed (`RequestFieldConstraint`:
`REQUIRED`, `NOT_BLANK`, `NOT_EMPTY`, `ELEMENT_COUNT`, `RANGE`,
`SUPPORTED_CHOICE`, or `ONEOF_REQUIRED`), with no request value. The server
stops at the first invalid field it finds, so a request can have others.
`request_validation` is absent when a validation failure does not belong to one
request field (such as `request-encoding-rejected` or
`caller-restriction-invalid`), and neither field paths nor request values are
recorded in audit logs, traces, or metrics.

Server 0.14.0 requires explicit [nested values](/docs/releases#check-required-values-before-dispatch).
For example, omit an instrument ID and the path can be
`instruments.instrument_id`. Inspect every list entry. Explicit zero
coordinates, false flags and unit scale count as supplied. A blank
instrument collection name fails `NOT_BLANK`. An explicitly unspecified
proximity mode fails `SUPPORTED_CHOICE`.

Policy, readiness and queue-capacity failures occur before field validation
and carry no validation detail. If the server reports `INTERNAL` with
diagnostic `request-violation-after-mapping` and disposition **outcome
unknown**, execution may have started. Follow the returned replay guidance.
Direct gRPC callers can read `request_validation` when the server supplies it.
The language clients do not expose this field on their operation errors.
This includes .NET and JavaScript/TypeScript through 0.8.0 and Python through
0.7.0. For the wire format available since Server 0.10.2, see
[Request Validation Details](/api/grpc/sa-2026.1.0529.7/discovery#request-validation-details).

## The Three Outcomes That Matter

Briosa reports what it can prove about each command:

- **Not started** means the command did not begin executing in SpatialAnalyzer
- **Completed** means SpatialAnalyzer returned a final MP result, whether that
  result was success or failure
- **Outcome unknown** means the command may have started, but Briosa could not
  confirm what ultimately happened

An unknown outcome can occur when a request times out, the caller stops waiting,
the Briosa worker exits, or a response is lost after execution begins. A request
that is still queued when its caller cancels or its deadline passes is
abandoned instead: it never reaches SpatialAnalyzer, and the server records it
as not started with diagnostic `queued-request-abandoned`. A gRPC caller that
cancelled does not receive that detail, so it still treats the outcome as
unknown.

From Server 0.13.1, an abandoned queued request also releases its queue slot and
reserved bytes. When the server refuses a queued or later request with
`sdk-recovery-required`, that request did not start. The call that was
interrupted keeps its own disposition, which can still be unknown.
Server 0.13.0 could report `worker-not-ready` or
`worker-execution-queue-closed` for the refused request. Server 0.13.1 uses
the new code when recovery is available for that request's SDK generation.
See [Server 0.13.1](/docs/releases#server-0131).

## When a Worker Retires

On Server 0.14.0, keep the interrupted call and the next refusal separate.
For example, call A lost its reply after dispatch and call B reached the
same retired worker generation. B can report `NOT_STARTED` and `MAY_REPLAY`.
A still has `STARTED_OUTCOME_UNKNOWN`. Never replay A automatically.

Check `GetSpatialAnalyzerSdkState` and compare the generation before taking
action. The guidance below applies to the later refusal.

| SDK State | Recovery Guidance | Action for the Lifecycle Owner |
| --- | --- | --- |
| `RECOVERY_AVAILABLE` | `WORKER_REPLACEMENT` with `sdk-recovery-required` | Request recovery for the observed generation, then reconnect without replay. |
| `OPERATOR_ACTION_REQUIRED` | `OPERATOR_INTERVENTION_REQUIRED` | Inspect the station first. A cleanup hold before connection can report `sdk-operator-action-required`. |
| Never started, stopped or disconnected | `WAIT_FOR_READINESS` | Start the SDK or connect as needed. |

During a cleanup hold the CLI and MCP refuse both stop and recovery with
`lifecycle-operator-action-required`. After inspection the owner can use
`StopSpatialAnalyzerSdk` or `RecoverSpatialAnalyzerSdk` directly with the
observed generation. Never infer a completed operation from a new worker.

## When a SpatialAnalyzer Dialog Blocks a Command

Job state or an argument value can make SpatialAnalyzer open a modal dialog,
which holds the command until someone dismisses it. When the command's
execution budget then expires and Briosa can identify a visible blocking dialog
of the single exact-target SpatialAnalyzer process, Briosa reports a watchdog
timeout whose outcome is unknown, with diagnostic `sa-modal-dialog-open` and
guidance that operator intervention is required (otherwise the generic timeout
diagnostic remains; readiness-probe and interaction-mode timeouts use the same
check). Read and dismiss the dialog in SpatialAnalyzer before recovering the
SDK; the clients never retry such a command. The
`Briosa:SpatialAnalyzer:InteractionMode` server setting can make SpatialAnalyzer
show fewer dialogs on an unattended station; see
[Windows Deployment](/docs/deployment/windows#spatialanalyzer-interaction-mode).

Replacing the worker can restore Briosa's availability, but it cannot determine
what SpatialAnalyzer already did. Likewise, cancelling a Briosa request stops
the caller from waiting; it does not necessarily stop work already underway in
the native SA SDK.

## Before Trying a Command Again

A failed request does not always mean the command is safe to repeat. For example,
a command with an unknown outcome may already have changed the active collection,
written a file, or modified another part of the SpatialAnalyzer state.

Briosa provides replay guidance with operation errors:

- **May replay** means the available evidence supports issuing the command again
- **Reconcile before replay** means you should first inspect SpatialAnalyzer or
  the affected external resource to determine what happened
- **Do not replay** means the command should not be repeated automatically

The first-party client libraries expose this guidance as structured error
information. Applications should follow it instead of automatically retrying
every timeout or connection failure.

## If You Use gRPC Directly

Direct gRPC consumers receive the same command results and safety information,
but must handle the transport contract themselves. On a failed operation, that
means reading the canonical gRPC status and decoding the structured
`OperationError` included in the `briosa-operation-error-bin` response metadata.

Using a first-party client library is the recommended approach for .NET,
Python, and JavaScript applications because the library performs that mapping
and presents the result using familiar conventions for the language.
