---
title: BriosaClient Lifecycle
description: Released client API for independently managing Briosa, SpatialAnalyzer, and the SpatialAnalyzer SDK from JavaScript and TypeScript.
sidebar_label: Overview and Types
---

# `BriosaClient` Lifecycle

[SA 2026.1.0529.7](/api/javascript/lifecycle) · [SA 2024.1.0508.5](/api/javascript/sa-2024.1.0508.5/lifecycle)

`BriosaClient` controls three separate resources. By default,
[`start()`](./start.md) launches the local Briosa server, starts a disconnected
SDK generation, launches a fresh SpatialAnalyzer application, connects the SDK,
and waits for MP readiness. The individual lifecycle methods remain available
for explicit control, diagnosis, and recovery.

## Methods

| Resource | Method | Result | Purpose |
| --- | --- | --- | --- |
| Briosa | [`start`](./start.md) | `Promise<void>` | Launch the local server and complete the default ready-for-MP startup procedure |
| Briosa | [`getServerSnapshot`](#server-snapshot-and-capabilities) | `Promise<BriosaServerSnapshot>` | Read server identity, readiness, the admission profile, and the admitted operations |
| Briosa | [`listCapabilities`](#server-snapshot-and-capabilities) | `Promise<BriosaCapabilityListing>` | List the admitted operations, and optionally the denied ones, for diagnosis |
| SpatialAnalyzer | [`getSpatialAnalyzerState`](./get-spatial-analyzer-state.md) | `Promise<SpatialAnalyzerLifecycleState>` | Read application and ownership state |
| SpatialAnalyzer | [`launchSpatialAnalyzer`](./launch-spatial-analyzer.md) | `Promise<SpatialAnalyzerLifecycleState>` | Launch the server's approved exact-target application |
| SpatialAnalyzer | [`closeOwnedSpatialAnalyzer`](./close-owned-spatial-analyzer.md) | `Promise<SpatialAnalyzerLifecycleState>` | Close only an application launched by this server |
| SA SDK | [`getSpatialAnalyzerSdkState`](./get-spatial-analyzer-sdk-state.md) | `Promise<SpatialAnalyzerSdkLifecycleState>` | Diagnose SDK process, connection, readiness, and recovery state |
| SA SDK | [`startSpatialAnalyzerSdk`](./start-spatial-analyzer-sdk.md) | `Promise<SpatialAnalyzerSdkLifecycleState>` | Start a new disconnected SDK generation |
| SA SDK | [`connectToSpatialAnalyzer`](./connect-to-spatial-analyzer.md) | `Promise<SpatialAnalyzerSdkLifecycleState>` | Connect the current SDK to local SpatialAnalyzer and prove MP readiness |
| SA SDK | [`reconnectToSpatialAnalyzer`](./reconnect-to-spatial-analyzer.md) | `Promise<SpatialAnalyzerSdkLifecycleState>` | Retry local connection and readiness with the current healthy SDK generation |
| SA SDK | [`stopSpatialAnalyzerSdk`](./stop-spatial-analyzer-sdk.md) | `Promise<SpatialAnalyzerSdkLifecycleState>` | Stop Briosa's SDK generation while leaving the application running |
| SA SDK | [`recoverSpatialAnalyzerSdk`](./recover-spatial-analyzer-sdk.md) | `Promise<SpatialAnalyzerSdkLifecycleState>` | Replace a lost or faulted SDK generation and leave it disconnected |
| Briosa | [`stop`](./stop.md) | `Promise<void>` | End the reusable client session and stop only an owned Briosa server |
| Briosa | [`Symbol.asyncDispose`](./async-dispose.md) | `Promise<void>` | Perform final client cleanup |

## Client Construction

Import [runtime enum objects](https://github.com/spatialanalyzer/briosa-js/blob/v0.8.0/targets/2024.1.0508.5/src/models.ts) from `'briosa'` to compare states,
for example `completion.state === MpCompletionState.partialSuccess`.
The same names remain available as TypeScript types.

```ts
export interface BriosaClientOptions {
  readonly commandTimeoutMs?: number | null;
}

export interface SpatialAnalyzerLaunchOptions {
  readonly jobFilePath?: string;
  readonly quickStartInstrumentName?: string;
  readonly startMinimized?: boolean;
}

export interface BriosaStartOptions extends BriosaLifecycleCallOptions {
  readonly serverSelection?: BriosaServerSelection;
  readonly logging?: BriosaLoggingOptions;
  readonly startSpatialAnalyzerSdk?: boolean;
  readonly launchSpatialAnalyzer?: boolean;
  readonly connectToSpatialAnalyzer?: boolean;
  readonly launchOptions?: SpatialAnalyzerLaunchOptions;
  readonly startupTimeoutMs?: number;
}

export declare function createBriosaClient(
  options?: BriosaClientOptions,
): BriosaClient;
```

Construction is dormant. `start()` locates and launches the matching Briosa
server on an owned loopback endpoint. Direct control of a manually started
server uses the public gRPC API rather than a separate first-party client
construction mode.

`BriosaStartOptions.startupTimeoutMs` defaults to `120_000` (two minutes). It is
one overall budget for the complete startup procedure requested by that call,
whichever phases are selected. When it expires, `start()` rejects with
`BriosaStartupError` and diagnostic `startup-timeout`, including while an RPC is
in flight. Two minutes covers the server's default worst case of about 100
seconds for a start that launches SpatialAnalyzer, with a 20-second margin;
[`start`](./start.md#startup-options) shows when to raise it. A value you set,
including an explicit `120000`, is always the budget.

The startup budget includes Windows installation discovery. If startup ends
before the client takes ownership of the session, it closes its transport
and server, including a server that finishes launching after timeout.
Aborting the `start()` caller's wait leaves the shared startup running.

An omitted
`startupTimeoutMs` is sized once, when the client first reads and validates the
server's identity. The deadline moves to the start of `start()` plus the larger
of two minutes and the server's startup allowance for the selected phases plus
20 seconds. Time already spent counts, and a startup that has already reached
its deadline is not extended. When the selected phases need an allowance the
server does not publish, the two minutes stay. From that point the client also
checks the clock before each later startup request, whether you set the budget
or not, and reports a step that fails at or past the deadline as
`startup-timeout` with that failure as its `cause`. If startup fails after the
client takes ownership of the session, that session refuses MP commands until
you call `stop()` and a new `start()` succeeds.

SpatialAnalyzer launch, SDK connection, identity verification, and readiness
probing retain their own server-configured safety bounds. Lifecycle methods add
no deadline of their own. Omitting `commandTimeoutMs`, or setting it to `null`, means the
client adds no MP-command deadline. Set `commandTimeoutMs` to a positive
finite value of at most 350,000,000,000,000 milliseconds. An invalid value
throws `RangeError` at construction. The client stores the timeout at
construction, so later changes to the options object have no effect.

The three startup switches are independent except that connecting requires the
same startup call to start an SDK generation. Launch options must remain at
their defaults when application launch is disabled. `jobFilePath` and
`quickStartInstrumentName` are mutually exclusive.

## SpatialAnalyzer Application State

```ts
export interface SpatialAnalyzerLifecycleState {
  readonly stateRevision: bigint;
  readonly applicationState: SpatialAnalyzerApplicationState;
  readonly ownership: SpatialAnalyzerOwnership;
  readonly applicationGeneration: number | null;
  readonly diagnosticCode: string | null;
}

export const SpatialAnalyzerApplicationState = Object.freeze({
  unspecified: 'unspecified',
  notRunning: 'notRunning',
  starting: 'starting',
  running: 'running',
  closing: 'closing',
  exited: 'exited',
  ambiguous: 'ambiguous',
  faulted: 'faulted',
} as const);
export type SpatialAnalyzerApplicationState =
  (typeof SpatialAnalyzerApplicationState)[keyof typeof SpatialAnalyzerApplicationState];

export const SpatialAnalyzerOwnership = Object.freeze({
  unspecified: 'unspecified',
  none: 'none',
  external: 'external',
  serverLaunched: 'serverLaunched',
} as const);
export type SpatialAnalyzerOwnership =
  (typeof SpatialAnalyzerOwnership)[keyof typeof SpatialAnalyzerOwnership];
```

## SpatialAnalyzer SDK State

```ts
export interface SpatialAnalyzerSdkLifecycleState {
  readonly stateRevision: bigint;
  readonly sdkState: SpatialAnalyzerSdkState;
  readonly sdkGeneration: number | null;
  readonly applicationGeneration: number | null;
  readonly connectionState: SpatialAnalyzerConnectionState;
  readonly executionReadinessState: SpatialAnalyzerExecutionReadinessState;
  readonly readyForMp: boolean;
  readonly recoveryState: SpatialAnalyzerSdkRecoveryState;
  readonly lastIncident: SpatialAnalyzerSdkIncident | null;
  readonly diagnosticCode: string | null;
}

export interface SpatialAnalyzerSdkIncident {
  readonly sdkGeneration: number;
  readonly terminationKind: SpatialAnalyzerSdkTerminationKind;
  readonly executionDisposition: ExecutionDisposition | null;
  readonly operationId: string | null;
  readonly diagnosticCode: string | null;
}

export const SpatialAnalyzerSdkState = Object.freeze({
  unspecified: 'unspecified',
  stopped: 'stopped',
  starting: 'starting',
  running: 'running',
  connecting: 'connecting',
  verifying: 'verifying',
  ready: 'ready',
  stopping: 'stopping',
  recovering: 'recovering',
  faulted: 'faulted',
} as const);
export type SpatialAnalyzerSdkState =
  (typeof SpatialAnalyzerSdkState)[keyof typeof SpatialAnalyzerSdkState];

export const SpatialAnalyzerSdkRecoveryState = Object.freeze({
  unspecified: 'unspecified',
  notRequired: 'notRequired',
  recoveryAvailable: 'recoveryAvailable',
  operatorActionRequired: 'operatorActionRequired',
  blocked: 'blocked',
} as const);
export type SpatialAnalyzerSdkRecoveryState =
  (typeof SpatialAnalyzerSdkRecoveryState)[keyof typeof SpatialAnalyzerSdkRecoveryState];

export const SpatialAnalyzerSdkTerminationKind = Object.freeze({
  unspecified: 'unspecified',
  startFailed: 'startFailed',
  sdkProcessExited: 'sdkProcessExited',
  sdkConnectionLost: 'sdkConnectionLost',
  workerProcessExited: 'workerProcessExited',
  controlChannelLost: 'controlChannelLost',
  watchdogTerminated: 'watchdogTerminated',
} as const);
export type SpatialAnalyzerSdkTerminationKind =
  (typeof SpatialAnalyzerSdkTerminationKind)[keyof typeof SpatialAnalyzerSdkTerminationKind];

export type SpatialAnalyzerSdkRecoveryMode = 'replaceWithoutReplay';

export const SpatialAnalyzerConnectionState = Object.freeze({
  unspecified: 'unspecified',
  disconnected: 'disconnected',
  connecting: 'connecting',
  connected: 'connected',
  faulted: 'faulted',
  stopping: 'stopping',
} as const);
export type SpatialAnalyzerConnectionState =
  (typeof SpatialAnalyzerConnectionState)[keyof typeof SpatialAnalyzerConnectionState];

export const SpatialAnalyzerExecutionReadinessState = Object.freeze({
  unspecified: 'unspecified',
  unverified: 'unverified',
  verifying: 'verifying',
  executionReady: 'executionReady',
  competingClientSuspected: 'competingClientSuspected',
  operatorRecoveryRequired: 'operatorRecoveryRequired',
} as const);
export type SpatialAnalyzerExecutionReadinessState =
  (typeof SpatialAnalyzerExecutionReadinessState)[keyof typeof SpatialAnalyzerExecutionReadinessState];

export const ExecutionDisposition = Object.freeze({
  unspecified: 'unspecified',
  notStarted: 'notStarted',
  startedOutcomeUnknown: 'startedOutcomeUnknown',
  completed: 'completed',
} as const);
export type ExecutionDisposition =
  (typeof ExecutionDisposition)[keyof typeof ExecutionDisposition];
```

These types preserve the public gRPC terms. In particular,
`startedOutcomeUnknown` is not converted to a generic connectivity error.

The client retains application and SDK generations and supplies generation
guards automatically. Callers never pass process IDs or generation values.

## Call Options and Errors

```ts
export interface BriosaLifecycleCallOptions {
  readonly signal?: AbortSignal;
}

export class BriosaSpatialAnalyzerError extends BriosaError {
  readonly kind: SpatialAnalyzerLifecycleFailureKind;
  readonly diagnosticCode: string;
  readonly recoveryGuidance: LifecycleRecoveryGuidance;
  readonly state: SpatialAnalyzerLifecycleState;
}

export class BriosaSpatialAnalyzerSdkError extends BriosaError {
  readonly kind: SpatialAnalyzerSdkLifecycleFailureKind;
  readonly diagnosticCode: string;
  readonly recoveryGuidance: LifecycleRecoveryGuidance;
  readonly state: SpatialAnalyzerSdkLifecycleState;
}
```

The client decodes the typed lifecycle error detail returned by the relevant
service. An SDK identity mismatch maps to `BriosaCompatibilityError`.
For `applicationNotFound` or `applicationAmbiguous`, the client rejects with
`BriosaSpatialAnalyzerError`. Its application state is `notRunning` or
`ambiguous`, respectively, with ownership `none` and generation `null`.
Other SDK lifecycle failures map to `BriosaSpatialAnalyzerSdkError`. MP-operation failures
use the operation error hierarchy in [Operation Errors](#operation-errors); an
SDK incident is also visible through `getSpatialAnalyzerSdkState()`.

```ts
export const SpatialAnalyzerLifecycleFailureKind = Object.freeze({
  unspecified: 'unspecified',
  validation: 'validation',
  stateConflict: 'stateConflict',
  applicationNotFound: 'applicationNotFound',
  applicationAmbiguous: 'applicationAmbiguous',
  launchFailed: 'launchFailed',
  notOwned: 'notOwned',
  sdkNotStopped: 'sdkNotStopped',
  timeout: 'timeout',
  internal: 'internal',
  callerCancelled: 'callerCancelled',
  callerDeadlineExceeded: 'callerDeadlineExceeded',
} as const);
export type SpatialAnalyzerLifecycleFailureKind =
  (typeof SpatialAnalyzerLifecycleFailureKind)[keyof typeof SpatialAnalyzerLifecycleFailureKind];

export const SpatialAnalyzerSdkLifecycleFailureKind = Object.freeze({
  unspecified: 'unspecified',
  validation: 'validation',
  stateConflict: 'stateConflict',
  applicationNotFound: 'applicationNotFound',
  applicationAmbiguous: 'applicationAmbiguous',
  sdkAlreadyActive: 'sdkAlreadyActive',
  sdkNotRunning: 'sdkNotRunning',
  sdkStartFailed: 'sdkStartFailed',
  sdkStopFailed: 'sdkStopFailed',
  recoveryNotRequired: 'recoveryNotRequired',
  sdkRecoveryFailed: 'sdkRecoveryFailed',
  identityMismatch: 'identityMismatch',
  operatorActionRequired: 'operatorActionRequired',
  timeout: 'timeout',
  internal: 'internal',
  sdkAlreadyConnected: 'sdkAlreadyConnected',
  sdkConnectionFailed: 'sdkConnectionFailed',
  reconnectNotRequired: 'reconnectNotRequired',
  sdkRecoveryRequired: 'sdkRecoveryRequired',
  callerCancelled: 'callerCancelled',
  callerDeadlineExceeded: 'callerDeadlineExceeded',
} as const);
export type SpatialAnalyzerSdkLifecycleFailureKind =
  (typeof SpatialAnalyzerSdkLifecycleFailureKind)[keyof typeof SpatialAnalyzerSdkLifecycleFailureKind];

export const LifecycleRecoveryGuidance = Object.freeze({
  unspecified: 'unspecified',
  none: 'none',
  refreshState: 'refreshState',
  retryAfterStateChange: 'retryAfterStateChange',
  correctEnvironment: 'correctEnvironment',
  stopSdkFirst: 'stopSdkFirst',
  recoverSdkWithoutReplay: 'recoverSdkWithoutReplay',
  operatorActionRequired: 'operatorActionRequired',
} as const);
export type LifecycleRecoveryGuidance =
  (typeof LifecycleRecoveryGuidance)[keyof typeof LifecycleRecoveryGuidance];
```

`callerCancelled` and `callerDeadlineExceeded` (added in Server 0.10.0 and client 0.5.0) describe the
caller's own interruption. They are distinct from `stateConflict`, and the
client never retries them. A remote caller rarely receives them, because gRPC
delivers no response after a cancellation or a deadline.

An aborted caller wait rejects with `BriosaCallAbortedError`, the
JavaScript-native outcome:

```ts
export class BriosaCallAbortedError extends BriosaError {
  readonly reason?: unknown;
}
```

Its `name` is `'AbortError'`, and `reason` keeps the reason of the aborted
`signal`. The error stops only the caller's wait. It carries no invented
execution disposition, and the client never retries.

### After an Aborted Lifecycle Call

Aborting the `signal` of a lifecycle call, for example with
`AbortSignal.timeout(...)`, stops only the caller's wait. A request that the
server had not accepted yet changes nothing. Once the server has accepted a
start, connection, reconnection, recovery, or launch, it finishes the exchange
under its own bounds, so a startup you abandoned may still produce a running or
ready generation.

- Refresh state with `getSpatialAnalyzerSdkState()` or
  `getSpatialAnalyzerState()` before deciding what to do next. Call
  `getServerSnapshot()` to reopen MP calls on a generation that became ready.
- While an accepted exchange runs, another lifecycle call fails with
  `BriosaSpatialAnalyzerSdkError` (or `BriosaSpatialAnalyzerError` for the
  application), kind `stateConflict`, diagnostic
  `sdk-lifecycle-transition-in-progress` (or
  `application-lifecycle-transition-in-progress`), and guidance `refreshState`.
  Refresh state and retry later, and stop a generation you own only after the
  transition has ended.
- After an aborted launch, the server keeps waiting for the application window
  under its own bound. Refresh application state before launching again.

A per-call deadline shorter than the server's worst case for that call can stop
the caller waiting before the server's typed failure, lifecycle state, and
recovery guidance arrive. Under the default server configuration, use at least
these deadlines. Each is the server's worst case to a typed answer, failure
cleanup included, plus 5 seconds for scheduling, transport, and an idle process
observation. Allow more on a heavily loaded machine.

| Call | Server Worst Case to a Typed Answer | Minimum Per-Call Deadline |
| --- | --- | --- |
| `startSpatialAnalyzerSdk` | 15 s (disconnected worker); 45 s if `Ready` reports an attached SDK and identity permits the probe | 20 s (disconnected); 50 s (attached) |
| `connectToSpatialAnalyzer` or `reconnectToSpatialAnalyzer` | 60 s | 65 s |
| `recoverSpatialAnalyzerSdk` | 25 s (disconnected worker); 55 s if the replacement's `Ready` reports an attached SDK and identity permits the probe | 30 s (disconnected); 60 s (attached) |
| `launchSpatialAnalyzer` | 30 s | 35 s |
| `closeOwnedSpatialAnalyzer` | 30 s | 35 s |
| `stopSpatialAnalyzerSdk` | The execution budget of any in-flight MP command, then 15 s | That budget plus 20 s |

When the server's bounds are raised, add the increase: `Briosa:Worker:StartupTimeout`
counts once for Start and Recover and twice for Connect,
`Briosa:Worker:ReadinessProbeTimeout` counts once for Connect (and once for Start
or Recover on the attached-SDK path), and the application startup and shutdown
bounds count once for Launch and Close.

The Connect row assumes no launch is in progress. A Connect waits for an
accepted `launchSpatialAnalyzer` to finish before the server accepts it, so
complete the launch first, or add its remaining startup time to the deadline.

## Server Snapshot and Capabilities

```ts
getServerSnapshot(
  options?: BriosaLifecycleCallOptions,
): Promise<BriosaServerSnapshot>;

listCapabilities(
  options?: BriosaCapabilityListOptions,
): Promise<BriosaCapabilityListing>;

export interface BriosaServerSnapshot {
  readonly briosaVersion: string;
  readonly sourceRevision: string;
  readonly protocolPackage: string;
  readonly spatialAnalyzerTarget: string;
  readonly readyForMp: boolean;
  readonly admissionProfile: string;
  readonly policyFingerprint: string;
  readonly operations: readonly BriosaOperationCapability[];
  readonly lifecycleBounds?: BriosaLifecycleBounds;
  readonly configuredSpatialAnalyzerInteractionMode?: ConfiguredSpatialAnalyzerInteractionMode;
  supports(fullyQualifiedMethod: string): boolean;
}

export interface BriosaLifecycleBounds {
  readonly startSdkMs: number | null;
  readonly launchSpatialAnalyzerMs: number | null;
  readonly connectSpatialAnalyzerMs: number | null;
  readonly recoverSdkMs: number | null;
  readonly stopSdkMs: number | null;
  readonly closeOwnedSpatialAnalyzerMs: number | null;
  readonly startupWithLaunchMs: number | null;
  readonly startupWithoutLaunchMs: number | null;
  readonly hostGracefulShutdown: BriosaHostShutdownBound;
}

export type BriosaHostShutdownBound =
  | { readonly kind: 'unavailable' }
  | { readonly kind: 'finite'; readonly milliseconds: number }
  | { readonly kind: 'unbounded' };

export const ConfiguredSpatialAnalyzerInteractionMode = Object.freeze({
  unknown: 'unknown',
  unchanged: 'unchanged',
  silent: 'silent',
  automatic: 'automatic',
  manual: 'manual',
} as const);
export type ConfiguredSpatialAnalyzerInteractionMode =
  (typeof ConfiguredSpatialAnalyzerInteractionMode)[keyof typeof ConfiguredSpatialAnalyzerInteractionMode];

export interface BriosaCapabilityListOptions extends BriosaLifecycleCallOptions {
  readonly includeDenied?: boolean;
}

export interface BriosaCapabilityListing {
  readonly admissionProfile: string;
  readonly policyFingerprint: string;
  readonly operations: readonly BriosaOperationCapability[];
}

export interface BriosaOperationCapability {
  readonly operationId: string;
  readonly grpcService: string;
  readonly rpc: string;
  readonly fullyQualifiedMethod: string;
  readonly riskFlags: readonly OperationRiskFlag[];
  readonly durationClass: OperationDurationClass;
  readonly validationStatus: OperationValidationStatus;
  readonly admission: OperationAdmission;
  readonly policyDenial?: PolicyDenialDetails | null;
  readonly requestOptions?: readonly BriosaOperationRequestOption[] | null;
}

export interface BriosaOperationRequestOption {
  readonly fieldName: string;
  readonly effect: OperationRequestOptionEffect;
  readonly condition: OperationRequestOptionCondition;
  readonly enablingEnumValues: readonly string[];
  readonly omission: OperationRequestOptionOmission;
  readonly admission: OperationAdmission;
  readonly policyDenial: PolicyDenialDetails | null;
}

export const OperationRequestOptionEffect = Object.freeze({
  unspecified: 'unspecified',
  interactiveUi: 'interactiveUi',
  backgroundWork: 'backgroundWork',
  unknown: 'unknown',
} as const);
export type OperationRequestOptionEffect =
  (typeof OperationRequestOptionEffect)[keyof typeof OperationRequestOptionEffect];

export const OperationRequestOptionCondition = Object.freeze({
  unspecified: 'unspecified',
  whenTrue: 'whenTrue',
  whenFalse: 'whenFalse',
  whenPresent: 'whenPresent',
  whenNonEmpty: 'whenNonEmpty',
  whenOneOf: 'whenOneOf',
  unknown: 'unknown',
} as const);
export type OperationRequestOptionCondition =
  (typeof OperationRequestOptionCondition)[keyof typeof OperationRequestOptionCondition];

export const OperationRequestOptionOmission = Object.freeze({
  unspecified: 'unspecified',
  doesNotActivate: 'doesNotActivate',
  activates: 'activates',
  required: 'required',
  unknown: 'unknown',
} as const);
export type OperationRequestOptionOmission =
  (typeof OperationRequestOptionOmission)[keyof typeof OperationRequestOptionOmission];

export interface PolicyDenialDetails {
  readonly rule: PolicyDenialRule;
  readonly deniedFlag: OperationRiskFlag | null;
  readonly admissionProfile: string | null;
  readonly callerRule?: CallerPolicyDenialRule;
  readonly callerAdmissionProfile?: string;
  readonly callerDeniedFlag?: OperationRiskFlag;
  readonly requestOptionField: string | null;
}

export const PolicyDenialRule = Object.freeze({
  unspecified: 'unspecified',
  profile: 'profile',
  flag: 'flag',
  override: 'override',
  exclusive: 'exclusive',
  unreviewed: 'unreviewed',
  unknown: 'unknown',
} as const);
export type PolicyDenialRule =
  (typeof PolicyDenialRule)[keyof typeof PolicyDenialRule];

export const CallerPolicyDenialRule = Object.freeze({
  callerProfile: 'callerProfile',
  callerFlag: 'callerFlag',
} as const);
export type CallerPolicyDenialRule =
  (typeof CallerPolicyDenialRule)[keyof typeof CallerPolicyDenialRule];

export const OperationRiskFlag = Object.freeze({
  unspecified: 'unspecified',
  filesystemMetadata: 'filesystemMetadata',
  filesystemRead: 'filesystemRead',
  filesystemWrite: 'filesystemWrite',
  filesystemDelete: 'filesystemDelete',
  destructive: 'destructive',
  codeExecution: 'codeExecution',
  physicalMotion: 'physicalMotion',
  deviceSession: 'deviceSession',
  deviceConfig: 'deviceConfig',
  interactiveUi: 'interactiveUi',
  externalIo: 'externalIo',
  unknown: 'unknown',
} as const);
export type OperationRiskFlag =
  (typeof OperationRiskFlag)[keyof typeof OperationRiskFlag];

export const OperationDurationClass = Object.freeze({
  unspecified: 'unspecified',
  quick: 'quick',
  longRunning: 'longRunning',
  interactive: 'interactive',
  unknown: 'unknown',
} as const);
export type OperationDurationClass =
  (typeof OperationDurationClass)[keyof typeof OperationDurationClass];

export const OperationValidationStatus = Object.freeze({
  unspecified: 'unspecified',
  noRecordedGap: 'noRecordedGap',
  fixturePending: 'fixturePending',
  atRiskUnvalidated: 'atRiskUnvalidated',
  unknown: 'unknown',
} as const);
export type OperationValidationStatus =
  (typeof OperationValidationStatus)[keyof typeof OperationValidationStatus];

export const OperationAdmission = Object.freeze({
  unspecified: 'unspecified',
  admitted: 'admitted',
  deniedProfile: 'deniedProfile',
  deniedFlag: 'deniedFlag',
  deniedOverride: 'deniedOverride',
  deniedExclusive: 'deniedExclusive',
  deniedUnreviewed: 'deniedUnreviewed',
  unknown: 'unknown',
} as const);
export type OperationAdmission =
  (typeof OperationAdmission)[keyof typeof OperationAdmission];
```

- `getServerSnapshot()` returns the owned server's identity, readiness, and
  admitted operations. It reports the server's resolved `admissionProfile`
  (`read-only`, `standard`, `device`, or `full`) and its opaque
  `policyFingerprint`. Compare the fingerprint only for equality, for example to
  tell whether a replacement generation runs under the same policy.
- Each capability carries its reviewed `riskFlags` (an ordered set in the
  server's order; an empty array means that no reviewed risk applies),
  `durationClass`, `validationStatus`, and `admission`, all taken from the
  server and never recomputed. A value that a later compatible server release adds maps
  to `'unknown'`; it never fails discovery. The validation status is
  informational and never blocks an admitted operation.
- The snapshot's `operations` are the admitted ones only, and
  `supports(fullyQualifiedMethod)` tells whether one is among them. A capability describes the
  operation's reviewed row: a request option can still open operator UI or leave
  work running, and the server can deny that request. The client does not
  pre-validate request options.
- `listCapabilities()` lists the admitted operations.
  `listCapabilities({ includeDenied: true })` is a diagnostic listing that also
  returns each denied operation, with its denial reason in `admission`:
  `deniedProfile`, `deniedFlag`, `deniedOverride`, `deniedExclusive`, or
  `deniedUnreviewed`. Denied entries never become callable and never change the
  generation's admitted set.
- The server's packaged `standard` profile is narrower than the Server 0.9.x default.
  The seven device-configuration setters (`setAbsoluteInstrumentScaleFactor`,
  `setMultiplyInstrumentScaleFactor`, `setRobotMachineModelLinkParameters`,
  `setActiveRobotCalibration`, `setRobotCalibrationToolFrame`,
  `setRobotCalibrationMeasurementOffsetInToolFrame`, and
  `setProbeOffsetFrameOffline`) need `Profile=device`, `Profile=full`,
  `Flags:device_config=allow`, or a per-operation `allow` override. Operations,
  and request options, that open or block on operator UI need the server's
  interactive opt-in
  (`Flags:interactive_ui=allow` or a per-operation `allow` override). Without
  it, a request that is denied only because one of its options opens operator
  UI fails with `operation-option-denied`, and a request for an operation that
  the profile doesn't admit fails with `operation-policy-denied`. Flags
  explicitly set to `deny` are checked before the profile, though: with
  `Flags:interactive_ui=deny`, a request whose option opens operator UI fails
  with `operation-option-denied` even when the profile doesn't admit its
  operation, unless one of the operation's own risk flags is set to `deny` too,
  in which case it fails with `operation-policy-denied`. Multi-call exclusive
  workflows (device, trapping, watch, robot-interface, and appliance sessions)
  are denied under every setting. The facades of denied operations stay in the
  package: a denied call fails with `BriosaOperationError` of kind `policyDenied` and
  disposition `notStarted`.

The snapshot and capability listing also include the details below. When the
server sends none, `policyDenial` and `requestOptions` are `null`, each
millisecond allowance in `lifecycleBounds` is `null`, `hostGracefulShutdown` has
`kind: 'unavailable'`, and `configuredSpatialAnalyzerInteractionMode` is
`'unknown'`. The client always sets these members. The types mark them optional
so that values written for client 0.5.0 still type-check.

- `lifecycleBounds` gives each of the server's lifecycle wait allowances in
  milliseconds, or `null` when it is unavailable; an absent or zero allowance is
  unavailable, never unbounded. Each covers only the server's own work and does
  not promise that a response arrives or a process exits within it.
  `startupWithLaunchMs` and `startupWithoutLaunchMs` size a startup of several
  requests and are not server deadlines; an omitted `startupTimeoutMs` uses
  these fields when startup starts the SDK and connects. Without connection it
  uses `startSdkMs`, `launchSpatialAnalyzerMs`, or their sum according to the
  phases selected. If no phase is selected or a required allowance is missing,
  the default stays two minutes.
- `configuredSpatialAnalyzerInteractionMode` is the interaction mode the server
  is configured to set after each Connect: the server's configuration, never
  SpatialAnalyzer's current mode.
- `requestOptions` lists the request fields that turn on operator UI or leave
  work running, each with its effect, condition, omission, and what the policy
  decides for a request that turns on that option alone. It is `[]` when no
  option applies, and `null` when the server does not describe options. The
  server still decides every request; the client never checks a request
  against these descriptions.
- `policyDenial` on a denied capability, on a request option, and on a
  [`policyDenied` error](#operation-errors) names the policy step that denied
  (`rule`), the risk flag set to deny (`deniedFlag`), the admission profile, and
  the request option field the server attributed the denial to. It holds names
  only, never a request value, and it never changes `admission`. A denied call
  can also report a [caller restriction](#caller-restrictions).

A value this client doesn't know is `'unknown'`, never a permission.

MP admission needs both the SDK state and the latest server snapshot to report
readiness. `start()` refreshes the snapshot itself when it connects the SDK. When
you connect the SDK yourself, for example after a control-plane-only `start()`,
call `getServerSnapshot()` once the SDK state is ready. Until then, MP calls
reject with `BriosaLifecycleError` and diagnostic `mp-command-admission-closed`.

### Caller Restrictions

A caller can restrict an individual request further than the server's policy.
This client reads the resulting denial details and never sends a restriction
itself. Discovery describes server policy only.

For these denials `rule` is `'unknown'`, as it was in Client 0.6.0. Check
`callerRule` to identify the restriction.

| `callerRule` | Detail to Read |
| --- | --- |
| `'callerProfile'` | `callerAdmissionProfile` names the profile the caller required. |
| `'callerFlag'` | `callerDeniedFlag` names the risk flag the caller denied. An unfamiliar flag is `'unknown'`. |

The three caller members are absent when the server did not send them.
`requestOptionField` names the request option involved, if there is one.
`admissionProfile` and `deniedFlag` continue to describe the server's own
policy.

## MP Completion

```ts
export interface BriosaCallOptions {
  readonly signal?: AbortSignal;
  readonly onMpCompletion?: (completion: MpCompletion) => void;
}

export const MpCompletionState = Object.freeze({
  succeeded: 'succeeded',
  partialSuccess: 'partialSuccess',
} as const);
export type MpCompletionState =
  (typeof MpCompletionState)[keyof typeof MpCompletionState];

export interface MpCompletion {
  readonly state: MpCompletionState;
  readonly mpResultCode: number;
}
```

Every MP function takes `BriosaCallOptions` as its optional last argument.
`signal` aborts the caller's wait. Client 0.5.0 added the `onMpCompletion`
observer. Neither is an MP input.

An MP that returns code 4 (PARTIAL SUCCESS) did its work, but not its full
intended effect. The call is never retried, and it resolves with its outputs
when the server retrieves all of them. `onMpCompletion` receives the call's
own `MpCompletion`, `succeeded` with MP code 2 or `partialSuccess` with MP code
4, so concurrent calls stay distinguishable.

[`getRelationshipAssociatedDataWithOutputs`](./relationship-operations.md#get-relationship-associated-data)
has one exception for MP code 2. With `allowPartialResults: true`, it can
resolve with the relationship type and individual points when the other three
lists are refused. The callback then receives `succeeded` with code 2. MP code
4 still requires every output.

```ts
await getWorkingDirectory(briosa, {
  onMpCompletion: ({ state, mpResultCode }) => {
    if (state === 'partialSuccess') console.warn(`MP code ${mpResultCode}`);
  },
});
```

The client checks every success, whether or not you pass a callback. A success
must carry MP execution details with `succeeded` and MP code 2, or
`partialSuccess` and MP code 4. Anything else rejects with `BriosaProtocolError`:
`mp-completion-missing` when the details are absent, and
`mp-completion-invalid` for any other state, a missing MP code, or a state that
disagrees with its code. The callback runs once, after that check and before the
client maps the outputs, so it still reports a completion whose output mapping
then fails. A failed call reports no completion. If `onMpCompletion`
throws, the promise rejects with the same thrown value. The command has
already completed. The client skips output mapping and never retries it.

The server retrieves the outputs before it replies. If it can't retrieve one
after code 4, the call rejects with `BriosaOperationError` instead, and the
callback isn't called, because the call didn't succeed. The kind is
`outputRetrievalFailure` when a getter returned no usable value or the worker
couldn't deliver the outputs, for example one too large to encode, and
`sdkCallFaulted` when a getter threw. Both have the `executionDisposition`
`completed` and the `replayGuidance` `doNotReplay`, and their `mpExecution`
keeps the state `partialSuccess` and MP code 4.

Four operations report code 4 as an ordinary `mpFailure` with MP code 4 instead.
`constructPointFromSurveyTargetCenter` and `setReportOptionsForObject` do so
because their target documentation says that code leaves the work undone.
`openSaFile` and `openTemplateFile` keep the failure mapping on this target too,
although the SA 2024.1.0508.5 documentation doesn't list code 4 for them,
because a false success would discard the open job.

### Returned References and Completed Failures

From Client 0.8.0, a single object or item that a call returns must have a
nonblank collection and name, a type defined for this target and consistent
retrieval rows. This includes `focusedItem` in a successful trapping status
read. A stored variable can hold an explicit `any`. A reporting frame must
have a concrete type. A successful reply that breaks this rule rejects with
`BriosaProtocolError` after `onMpCompletion` runs. The command ran, and the
client never repeats it.

`constructTcpFixture` can fail in three ways after its MP step completes.

| Case | Error | `onMpCompletion` |
| --- | --- | --- |
| A successful reply returns an object, both forms, nothing or an item without a collection, name or known type | `BriosaProtocolError` | Called first |
| SpatialAnalyzer returns the fixture without its type | `BriosaOperationError` with kind `outputRetrievalFailure` | Not called |
| Client 0.7.0 sent an object reference and the result is a TCP fixture | `BriosaOperationError` with diagnostic code `result-mapping-failed` | Not called |

The server reports both typed failures as `DATA_LOSS` with the
`executionDisposition` `completed` and the `replayGuidance` `doNotReplay`. The
fixture may already exist. Inspect the job before you act, and never call
`constructTcpFixture` again to get the reference, even after you upgrade or
roll back the client or server. Other failures can report
`startedOutcomeUnknown`, so check both properties first.

## Operation Errors

```ts
export class BriosaOperationError extends BriosaError {
  readonly operationId: string;
  readonly kind: OperationFailureKind;
  readonly diagnosticCode: string;
  readonly executionDisposition: ExecutionDisposition;
  readonly recoveryGuidance: RecoveryGuidance;
  readonly replayGuidance: ReplayGuidance;
  readonly replaySafety: ReplaySafety;
  readonly mpExecution: MpExecutionDetails | null;
  readonly policyDenial?: PolicyDenialDetails | null;
  get completionUnknown(): boolean;
  get reconciliationRequired(): boolean;
}

export class BriosaTransportError extends BriosaError {
  readonly diagnosticCode: string;
}

export class BriosaProtocolError extends BriosaError {
  readonly diagnosticCode: string;
}

export const OperationFailureKind = Object.freeze({
  unspecified: 'unspecified',
  validation: 'validation',
  unsupported: 'unsupported',
  spatialAnalyzerUnavailable: 'spatialAnalyzerUnavailable',
  workerUnavailable: 'workerUnavailable',
  callerCancelled: 'callerCancelled',
  callerDeadlineExceeded: 'callerDeadlineExceeded',
  workerWatchdogTimeout: 'workerWatchdogTimeout',
  workerFailure: 'workerFailure',
  executeStepRejected: 'executeStepRejected',
  mpFailure: 'mpFailure',
  outputRetrievalFailure: 'outputRetrievalFailure',
  internal: 'internal',
  policyDenied: 'policyDenied',
  mpResultRetrievalFailure: 'mpResultRetrievalFailure',
  sdkArgumentRejected: 'sdkArgumentRejected',
  overloaded: 'overloaded',
  sdkCallFaulted: 'sdkCallFaulted',
} as const);
export type OperationFailureKind =
  (typeof OperationFailureKind)[keyof typeof OperationFailureKind];

export const RecoveryGuidance = Object.freeze({
  unspecified: 'unspecified',
  none: 'none',
  waitForReadiness: 'waitForReadiness',
  workerReplacement: 'workerReplacement',
  operatorInterventionRequired: 'operatorInterventionRequired',
} as const);
export type RecoveryGuidance =
  (typeof RecoveryGuidance)[keyof typeof RecoveryGuidance];

export const ReplayGuidance = Object.freeze({
  unspecified: 'unspecified',
  doNotReplay: 'doNotReplay',
  mayReplay: 'mayReplay',
  reconcileBeforeReplay: 'reconcileBeforeReplay',
} as const);
export type ReplayGuidance =
  (typeof ReplayGuidance)[keyof typeof ReplayGuidance];

export const ReplaySafety = Object.freeze({
  unspecified: 'unspecified',
  safe: 'safe',
  unsafe: 'unsafe',
  unknown: 'unknown',
} as const);
export type ReplaySafety = (typeof ReplaySafety)[keyof typeof ReplaySafety];

export const MpExecutionState = Object.freeze({
  unspecified: 'unspecified',
  succeeded: 'succeeded',
  executeStepRejected: 'executeStepRejected',
  failed: 'failed',
  resultUnavailable: 'resultUnavailable',
  argumentRejected: 'argumentRejected',
  partialSuccess: 'partialSuccess',
} as const);
export type MpExecutionState =
  (typeof MpExecutionState)[keyof typeof MpExecutionState];

export const OutputRetrievalState = Object.freeze({
  unspecified: 'unspecified',
  retrieved: 'retrieved',
  notAttempted: 'notAttempted',
  failed: 'failed',
} as const);
export type OutputRetrievalState =
  (typeof OutputRetrievalState)[keyof typeof OutputRetrievalState];

export interface OutputRetrievalDetails {
  readonly fieldName: string;
  readonly state: OutputRetrievalState;
  readonly diagnosticCode: string | null;
}

export interface MpExecutionDetails {
  readonly state: MpExecutionState;
  readonly mpResultCode: number | null;
  readonly outputRetrievals: readonly OutputRetrievalDetails[];
}
```

`BriosaOperationError` carries a valid typed operation failure. Its
`completionUnknown` is true for `startedOutcomeUnknown`, and
`reconciliationRequired` adds the replay guidance `reconcileBeforeReplay`.
Its constructor takes `operationId`, `kind`, `diagnosticCode`,
`executionDisposition`, `recoveryGuidance`, `replayGuidance`,
`replaySafety`, and the optional `mpExecution`, in that order; client 0.5.1
adds the optional `policyDenial` (`PolicyDenialDetails | null`) as a ninth and
last argument, after `mpExecution`, and the error keeps it only for kind
`policyDenied`.
`BriosaTransportError` reports a transport failure without a valid typed
operation detail. Its `diagnosticCode` is `transport-` followed by the gRPC
status name in lower kebab case, such as `transport-deadline-exceeded` or
`transport-unavailable`, or `typed-error-malformed` when a typed detail cannot be
decoded. A client-wide `commandTimeoutMs` deadline that expires is reported this
way.

- **MP execution details.** `mpExecution` carries the server's value-free MP
  state, MP code, and output retrievals, or `null` when the server sent none. A
  `partialSuccess` state stays distinct there, for example when an output could
  not be retrieved after code 4. `outputRetrievals` holds the per-output states
  that the server reports. They don't always identify the getter that failed:
  when the worker can't deliver the outputs, every output can be marked
  `failed`, whether the kind is `outputRetrievalFailure` or `sdkCallFaulted`.
- **SDK call faults.** `sdkCallFaulted` reports that one SDK call threw during
  the MP sequence. It is its own kind, never folded into `internal` or a
  retrieval failure. Read the proven phase from `executionDisposition`:
  `notStarted` (before Execute Step; do not replay), `startedOutcomeUnknown`
  (reconcile before any replay), or `completed` (an output getter threw after
  the MP returned code 2 or 4).
- **Modal dialogs.** When a SpatialAnalyzer modal dialog holds an MP, the failure
  stays `workerWatchdogTimeout` with `startedOutcomeUnknown`, its diagnostic is
  `sa-modal-dialog-open`, and its recovery guidance is
  `operatorInterventionRequired`: an operator must dismiss the dialog, and
  replacing the worker does not help. A readiness probe held by a dialog reports
  the same diagnostic with operator recovery guidance. The client surfaces both
  unchanged and never retries. The server setting
  `Briosa:SpatialAnalyzer:InteractionMode` (default `Unchanged`; `Silent` is
  recommended for unattended stations) sets SpatialAnalyzer's interaction mode
  after every Connect. SpatialAnalyzer keeps the mode across restarts and has no
  getter for it. Clients don't set it.
- **Policy denials.** A call that the server's admission policy denies fails with
  kind `policyDenied` and disposition `notStarted`. See
  [Server Snapshot and Capabilities](#server-snapshot-and-capabilities).
  `policyDenial` identifies the server rule or
  [caller restriction](#caller-restrictions) that denied it. It is `null` for
  every other kind and when the server sends no detail. It never changes the
  error's kind, disposition, or guidance.
- **Rejected arguments.** Omitted optional inputs follow the method defaults.
  A missing required value or invalid scalar type raises `TypeError` locally.
  An out-of-range 32-bit integer raises `RangeError`. A malformed scalar in
  a response raises `BriosaProtocolError` with `invalid-scalar-value`.
  A server validation failure with `request-validation-failed` and disposition
  `notStarted` is safe to correct and resend.
- **Aborted calls.** Aborting the `signal` of an MP call rejects with
  `BriosaCallAbortedError`. Aborting while the call waits for admission
  prevents dispatch. After dispatch, an abort stops the caller's wait
  without proving that SpatialAnalyzer stopped the command.
- **No automatic replay.** The client never retries an MP operation; follow the
  failure's replay guidance.

### SDK Recovery and Earlier Calls

A timeout or worker failure can leave an SDK generation that needs
replacement. While its `recoveryState` is `recoveryAvailable`, Server 0.14.0
refuses later admitted MP calls before dispatch. The error carries these
details.

| Property | Value |
| --- | --- |
| `kind` | `workerUnavailable` |
| `diagnosticCode` | `sdk-recovery-required` |
| `executionDisposition` | `notStarted` |
| `recoveryGuidance` | `workerReplacement` |
| `replayGuidance` | `mayReplay` |

**These details describe the refused call only.** The call that was
interrupted earlier keeps its own error, which can report
`startedOutcomeUnknown` and different replay guidance. Reconcile that call
against the current job before you decide whether to repeat it.

1. Call `getSpatialAnalyzerSdkState()` and check `recoveryState` and
   `lastIncident`.
2. If the state is `recoveryAvailable`, the application that owns the
   lifecycle can call
   [`recoverSpatialAnalyzerSdk('replaceWithoutReplay')`](./recover-spatial-analyzer-sdk.md).
3. Connect the replacement with
   [`connectToSpatialAnalyzer()`](./connect-to-spatial-analyzer.md). It starts
   disconnected, and calls sent before it is ready are refused with
   `waitForReadiness`.

Waiting does not restore a retired generation. Recovery never replays an
earlier command, and the client repeats neither call. `lastIncident` still
describes the earlier failure after the replacement starts.

With `operatorActionRequired`, a refused call reports
`operatorInterventionRequired`. Inspect the station before requesting any
lifecycle change. A generation that is stopped or disconnected without a
fault reports `waitForReadiness`.

## Complete Example

```ts
import {
  createBriosaClient,
  getWorkingDirectory,
} from 'briosa';

await using briosa = createBriosaClient();
await briosa.start();

const workingDirectory = await getWorkingDirectory(briosa);
```

This is the default fresh-application procedure. Pass `BriosaStartOptions` to
select a different startup sequence or controlled application launch inputs.
Ordinary client stop or asynchronous disposal never closes SpatialAnalyzer.
