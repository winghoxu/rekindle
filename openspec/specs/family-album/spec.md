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
