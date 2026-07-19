## ADDED Requirements

### Requirement: Game store exposes an action for submitting a job application
The system SHALL expose `submitApplication({ jobId, companyName })` on the game store, which adds a `JobApplication` to `applications` with `id` set to `` `app-${jobId}` ``, the given `jobId` and `companyName`, and `status: 'submitted'`; it is a no-op if an application with that `jobId` already exists.

#### Scenario: Submitting a new application
- **WHEN** `submitApplication({ jobId: 'job-1', companyName: 'Initech' })` is called and no application exists for `'job-1'`
- **THEN** `applications` gains an entry `{ id: 'app-job-1', jobId: 'job-1', companyName: 'Initech', status: 'submitted' }`

#### Scenario: Submitting a duplicate application is a no-op
- **WHEN** `submitApplication({ jobId: 'job-1', companyName: 'Initech' })` is called and `applications` already has an entry with `jobId: 'job-1'`
- **THEN** `applications` is unchanged
