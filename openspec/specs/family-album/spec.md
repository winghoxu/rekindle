# family-album Specification

## Purpose
Help families find recipe memories in a clear timeline and explore the approved Rekindle design as a working demo.

## Requirements

### Requirement: Browse and filter memories
The site SHALL show sample memories by year, newest first, and combine text, person, year and dish filters.

#### Scenario: Find a memory
- **WHEN** the visitor changes a filter
- **THEN** only matching memories and their count appear, and clearing filters restores all memories

#### Scenario: No matches
- **WHEN** no memories match
- **THEN** an empty state offers a clear filters action

### Requirement: Open a memory
The site SHALL let visitors open recipe details and return to the album without losing filters.

#### Scenario: Read a recipe
- **WHEN** a visitor opens a memory
- **THEN** the dish, person, story and recipe are shown with a clear close action

### Requirement: Save local drafts
The site SHALL allow a visitor to add a text memory draft and state that it is stored only on this device.

#### Scenario: Save a draft
- **WHEN** the visitor submits valid draft details
- **THEN** the draft appears in the timeline and remains after reload when browser storage is available

### Requirement: Responsive navigation
The site SHALL provide keyboard-accessible controls and usable layouts on phones and desktop screens.

#### Scenario: Browse on a phone
- **WHEN** the viewport is 390 pixels wide
- **THEN** search, filters, cards and navigation remain available without horizontal overflow

### Requirement: Explore memories by globe and list
The site SHALL offer a rotatable globe with selectable places and a list of the same matching memories, preserving collection and search when changing views.

#### Scenario: Discover and return
- **WHEN** a visitor searches, selects a place, opens a memory and returns
- **THEN** the prior collection, query, place and view remain available

#### Scenario: Use the list instead
- **WHEN** the visitor switches to the list or the globe cannot load
- **THEN** the same matching memories remain reachable without globe gestures

### Requirement: Separate sample collections and local drafts
The site SHALL label sample content and keep local drafts out of Explore. Memories without coordinates SHALL remain findable in the family list without false map positions.

#### Scenario: Explore sample stories
- **WHEN** a visitor selects Explore after saving a local draft
- **THEN** only designated Explore samples appear and the draft remains in the family album/list

#### Scenario: Unlocated draft
- **WHEN** a saved draft has no known coordinates
- **THEN** it is visible in family search/list and is not plotted at an invented place

### Requirement: Apply phone filters together
The phone filter screen SHALL keep pending choices separate from applied filters, with explicit apply, cancel and clear actions.

#### Scenario: Apply or cancel
- **WHEN** the visitor changes pending choices and selects Apply or Close
- **THEN** Apply updates the album together while Close preserves the previous applied filters

#### Scenario: Clear choices
- **WHEN** the visitor clears pending filters and applies them
- **THEN** all filter choices reset and the current search determines the result set

### Requirement: Consistent minimal typography
Ember SHALL use Intel One Mono for its interface, with bold headings and key actions, readable regular body text, consistent spacing and restrained dividers across phone and desktop views.

#### Scenario: Move between screens
- **WHEN** the visitor opens welcome, globe, list, album, filters, details and drafts
- **THEN** each uses the same type family and weight hierarchy with legible fallback for unsupported characters

### Requirement: Accessible phone discovery
The site SHALL provide working bottom navigation, keyboard alternatives to globe gestures, readable empty states and layouts without horizontal overflow at phone widths from 320 pixels.

#### Scenario: Small phone and keyboard
- **WHEN** the visitor uses a 320-pixel viewport, keyboard navigation or reduced motion
- **THEN** controls remain usable, content stays clear of the tab bar, and globe rotation has a non-drag alternative without automatic motion

#### Scenario: No search results
- **WHEN** globe or list search matches no memories
- **THEN** the site shows an empty state with a working reset instead of a stale selected memory

### Requirement: Combined memory capture preserves the approved phone design
The app SHALL combine the implemented voice and simplified capture features with Intel One Mono, the globe and the welcome tagline without losing existing device-local memories.

#### Scenario: Story-first capture and later editing
- **WHEN** a person enters only a story and saves it
- **THEN** the app saves a local memory with a suggested editable title and no invented event date, opens its details, and allows optional details to be added later

#### Scenario: Recording review and persistence
- **WHEN** a person records or uploads audio, reviews its transcript, requests English translation and saves
- **THEN** the app stores the original audio and reviewed text on the device and supports playback after reload

#### Scenario: Editing retains audio
- **WHEN** a person edits the optional details of a saved voice memory
- **THEN** its original recording and translation remain attached and playable

#### Scenario: Existing draft compatibility
- **WHEN** the combined preview opens a memory saved by an earlier branch
- **THEN** the memory remains readable and local, and does not enter the public sample collection

#### Scenario: Recoverable capture
- **WHEN** a save fails or another tab changes the edited memory
- **THEN** the form retains pending words and presents a recovery action rather than silently overwriting saved data
