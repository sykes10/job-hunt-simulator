## MODIFIED Requirements

### Requirement: Game store exposes an action to advance career level
The system SHALL expose `advanceCareerLevel()` on the game store, which sets `careerLevel` to the next value in the `careerLevels` sequence (`'unemployed' → 'intern' → 'junior' → 'mid-level' → 'senior' → 'staff'`); calling it while `careerLevel` is already `'staff'` is a no-op.

#### Scenario: Advancing from unemployed
- **WHEN** `advanceCareerLevel()` is called while `careerLevel` is `'unemployed'`
- **THEN** `careerLevel` becomes `'intern'`

#### Scenario: Advancing through the full ladder
- **WHEN** `advanceCareerLevel()` is called five times in a row starting from `'unemployed'`
- **THEN** `careerLevel` moves through `'intern'`, `'junior'`, `'mid-level'`, `'senior'`, and ends at `'staff'`

#### Scenario: Advancing at the top level is a no-op
- **WHEN** `advanceCareerLevel()` is called while `careerLevel` is `'staff'`
- **THEN** `careerLevel` remains `'staff'`
