<!--
Sync Impact Report
Version change: unversioned to 1.0.0
Modified principles: None; the previous document contained only unresolved scaffold placeholders.
Added principles: Strict TypeScript and Feature Architecture; Clear State and Data Ownership;
  Calm, Accessible, Consistent UI; Tested and Efficient Features; Privacy, Scope, and Dependency Discipline.
Added sections: Platform and Architecture Constraints; Design and Development Standards.
Removed sections: None.
Follow-up TODOs: None.
-->

# Medito-Inspired Meditation App Constitution

## Core Principles

### I. Strict TypeScript and Feature Architecture
All application code MUST use strict TypeScript and MUST avoid `any`; use `unknown` with
appropriate narrowing when a value's type is not known. Code MUST be organized by feature, with
presentation, business logic, data access, and navigation responsibilities kept separate.
Reusable feature behavior MUST live in custom hooks or shared modules where appropriate, and
components MUST remain focused and maintainable. This structure makes features independently
understandable and changes safer to test.

### II. Clear State and Data Ownership
Redux Toolkit MUST manage only appropriate client-side global state. TanStack Query MUST own
server data, caching, and synchronization. Components and hooks MUST NOT create competing sources
of truth for the same data. Axios configuration and shared API error handling MUST be centralized;
authentication handling MUST also be centralized when the approved feature specification requires
it. This separation keeps server synchronization predictable and API behavior consistent.

### III. Calm, Accessible, Consistent UI
React Native Paper MUST be used consistently for application UI. Screens and components MUST
follow shared typography, color, spacing, and component behavior to provide a calm,
distraction-free meditation experience. Layouts MUST adapt to supported device sizes, controls
MUST have accessible labels and adequate contrast and touch targets, and applicable screens MUST
provide clear loading, empty, error, and success states. Light and dark themes MUST remain
consistent where both are required. Transitions MUST be smooth and purposeful; animation MUST
not impair accessibility or add distraction.

### IV. Tested and Efficient Features
Important business logic and user flows MUST have appropriate unit and integration tests.
Features MUST be validated for their specified behavior, including relevant state and failure
cases. Performance optimizations MUST address a demonstrated or likely user-facing cost and MUST
preserve readability and behavior. This keeps quality measurable without adding complexity
without cause.

### V. Privacy, Scope, and Dependency Discipline
Implementation MUST follow the approved feature specification and MUST NOT introduce behavior
outside its scope or assumptions about undocumented APIs or backend behavior. Missing
requirements that materially affect implementation MUST be clarified before proceeding.
Personal data MUST be handled only as required by the approved specification and with
privacy-preserving defaults. Dependencies MUST be justified, and native modules MUST NOT be
introduced until their compatibility with the project's Expo setup and supported platforms has
been verified.

## Platform and Architecture Constraints

- The application MUST support Android and iOS using React Native with Expo and TypeScript.
- The established stack is React Native Paper for UI, Redux Toolkit for client-side global state,
  TanStack Query for server state, and Axios for HTTP requests.
- Platform-specific behavior MUST use Expo-compatible approaches unless compatibility has been
  checked for both supported platforms and the change is approved.
- Shared API configuration, error handling, and any required authentication handling MUST be
  reused rather than reimplemented separately by features.

## Design and Development Standards

- Features MUST reuse existing design tokens, components, hooks, and architectural patterns when
  suitable; duplicated implementations MUST be avoided.
- UI changes MUST account for responsive layouts, accessibility, theme requirements, and
  loading, empty, error, and success states relevant to the feature.
- Feature work MUST include tests for important behavior and MUST pass the repository's relevant
  checks before completion.
- Significant architectural decisions MUST be documented in the project's established
  documentation location.
- Work MUST remain within the approved feature scope. If requirements or API behavior are
  underspecified in a way that changes the design or behavior, implementation MUST pause for
  clarification rather than inventing a contract.

## Governance

This constitution defines the engineering constraints for the project. An approved feature
specification defines feature scope and behavior; conflicts or gaps between them MUST be raised
for resolution before implementation. Proposed amendments MUST be reviewed and approved by the
project maintainers, and changes MUST update this document and its version/date line.

Versioning follows semantic versioning: MAJOR for backward-incompatible governance changes,
MINOR for new principles or materially expanded requirements, and PATCH for clarifications and
non-semantic refinements. Feature reviews and relevant quality checks MUST verify compliance with
this constitution. Any approved exception MUST state its scope and rationale in the relevant
change documentation.

**Version**: 1.0.0 | **Ratified**: 2026-11-21 | **Last Amended**: 2026-11-21
