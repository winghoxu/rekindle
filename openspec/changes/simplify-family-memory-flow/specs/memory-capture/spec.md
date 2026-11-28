# Memory capture

## Purpose
Let family members save a story with little typing, add details later, and return to their album without losing their place or words.

## ADDED Requirements

### Requirement: Returning entry opens the album
The app SHALL open returning visitors at the album on a bare entry, retain a short first-visit welcome, and keep Explore available without requiring it for capture. Explicit destinations SHALL take precedence.

#### Scenario: Return after entering the album
- **WHEN** a visitor who has entered the album opens the app again
- **THEN** the album opens without a welcome-screen action

#### Scenario: Direct destination
- **WHEN** a returning visitor opens a valid explicit destination
- **THEN** that destination opens instead of being replaced by the album

### Requirement: Story alone is enough
The app SHALL save a nonblank story without requiring a title, person, dish, date, place, or recipe. It SHALL offer an editable title from the story and optional details without another required screen.

#### Scenario: Minimal capture
- **WHEN** the user enters only a valid story and saves it
- **THEN** the story is stored and shown with a suggested title after two action taps from the album

#### Scenario: Invalid story
- **WHEN** the user submits a blank story or a story longer than the supported limit
- **THEN** saving is prevented with a clear message and entered text remains available

### Requirement: Reuse known details
The app SHALL offer existing nonblank people and dishes as optional choices, allow new values, and preserve user-entered titles when the story changes.

#### Scenario: Choose or enter details
- **WHEN** the user opens optional details
- **THEN** existing people and dishes can be selected without typing and new values can be entered

#### Scenario: Custom title
- **WHEN** a user changes a suggested title and then changes the story
- **THEN** the custom title remains unchanged

### Requirement: Unknown dates stay unknown
A story without an event date SHALL remain visible in a separate undated group. The app SHALL distinguish an event date from when the story was saved.

#### Scenario: Save without a date
- **WHEN** a user saves without an event date
- **THEN** the memory appears as undated and is not assigned to the current year

#### Scenario: Add date later
- **WHEN** a user adds an event date to an undated memory
- **THEN** it appears in the matching dated group and year filter without duplication

### Requirement: Edit local memories later
Users SHALL be able to reopen and edit their saved local stories and details. An edit SHALL retain the record identity and other saved memories; sample stories SHALL not be overwritten.

#### Scenario: Edit saved details
- **WHEN** a user adds a dish to a saved local story and saves changes
- **THEN** the same memory is updated and remains readable after reload

#### Scenario: Concurrent change
- **WHEN** another tab has changed or removed the memory being edited
- **THEN** the app reports the conflict, preserves the pending text, and does not overwrite the newer stored state

### Requirement: Keep words on interruption or failure
The app SHALL retain unfinished text during navigation within a visit. Failed saves SHALL preserve entered values and the previous stored data, provide recovery, and never report success.

#### Scenario: Close and resume
- **WHEN** a user closes an unfinished memory and reopens capture during the same visit
- **THEN** the unfinished values are restored

#### Scenario: Storage failure
- **WHEN** storage refuses a create or edit
- **THEN** all entered values remain available with retry and copy actions and prior saved records remain intact

### Requirement: Keep album context
Returning from a memory SHALL restore album filters, position, and keyboard focus. Empty albums and empty search results SHALL offer a direct next action.

#### Scenario: Read and return
- **WHEN** the user opens a memory and returns through Back or the app control
- **THEN** the prior filters, scroll position, and focused memory are restored

#### Scenario: No content
- **WHEN** the album is empty or filters match no stories
- **THEN** the user can respectively add a memory or clear filters directly

### Requirement: Keep existing local drafts
The app SHALL keep existing local drafts readable without changing their story, event date, identity, or recipe, and SHALL retain drafts added by another tab during capture.

#### Scenario: Existing data
- **WHEN** the updated app loads previously saved drafts
- **THEN** their content and dates remain unchanged and their stories can still be opened

#### Scenario: Another tab adds a memory
- **WHEN** another tab saves a memory while a new story is being written
- **THEN** saving the new story retains both memories

### Requirement: Explore sample stories
Explore SHALL provide a searchable list of sample stories, keep local memories out of that list, and restore its query when returning from a sample memory.

#### Scenario: Search and return
- **WHEN** a user searches sample stories, opens a match, and returns
- **THEN** the same search and matching list remain visible

#### Scenario: Local story stays in album
- **WHEN** a user saves a local story and opens Explore
- **THEN** the local story remains available in Album and is absent from Explore
