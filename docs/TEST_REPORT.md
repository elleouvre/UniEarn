# UniEarn Test Report

Tested with Thunder Client against the running backend (localhost:8080) and JUnit 5 for the unit tests.
Fill in the "Actual result" and "Pass/Fail" columns while you test. Do not fill them in before running the test.

## Unit tests (JUnit 5)

| ID | Feature | Test | Expected result | Actual result | Pass/Fail |
|----|---------|------|-----------------|---------------|-----------|
| U1 | Badge level | 1 gig, average 5.0 | BRONZE | | |
| U2 | Badge level | 3 gigs, average 4.0 | SILVER | | |
| U3 | Badge level | 3 gigs, average 3.9 | BRONZE | | |
| U4 | Badge level | 5 gigs, average 4.5 | GOLD | | |
| U5 | Badge level | 5 gigs, average 4.4 | SILVER | | |
| U6 | Class overlap | overlapping, fully inside, same times | overlaps = true | | |
| U7 | Class overlap | back-to-back, different times | overlaps = false | | |
| U8 | Job clash | job overlaps a class on a work day | conflict = true, class name shown | | |
| U9 | Job clash | back-to-back job, different day | conflict = false | | |
| U10 | Job clash | job without times, employer viewer | conflict fields are null | | |
| U11 | Job filter | fitsMySchedule as student | only jobs with times and no clash | | |
| U12 | Job filter | fitsMySchedule as employer | 403 | | |

## API tests (Thunder Client)

| ID | Feature | Steps | Expected result | Actual result | Pass/Fail |
|----|---------|-------|-----------------|---------------|-----------|
| T1 | Class overlap rejected | Student: POST /api/schedule Monday 09:00-10:30, then another class Monday 10:00-11:00 | Second request returns 409 with the clashing class name | | |
| T2 | Back-to-back class allowed | Student: POST /api/schedule Monday 10:30-12:00 | 201 | | |
| T3 | Schedule matching | Student has Monday 08:00-10:00. Employer posts a job with workDays MONDAY, 09:00-11:00. Student: GET /api/jobs | Job shows conflictsWithMySchedule true and the class name | | |
| T4 | Schedule matching filter | Student: GET /api/jobs?fitsMySchedule=true | Only jobs with times that do not clash. Employer using it gets 403 | | |
| T5 | Job filters | GET /api/jobs?minPay=80&location=IT Park | Only open jobs paying 80 or more in IT Park. minPay greater than maxPay returns 400 | | |
| T6 | Apply, accept, complete | Student: POST /api/applications. Employer: PATCH accept, then PATCH complete | Status goes PENDING, ACCEPTED, COMPLETED. A second apply to the same job returns 409 | | |
| T7 | Rating creates Bronze badge | Employer: POST /api/ratings with score 5 on the completed application. Student: GET /api/badges/mine | BRONZE badge for the job's skill | | |
| T8 | More rated gigs upgrade the badge | (write down how you set up the data) Complete and rate 3 gigs in the same skill with average 4.0 or higher. GET /api/badges/mine | Badge becomes SILVER | | |
| T9 | Badge removed when good ratings are deleted | Employer: DELETE /api/ratings/{id} for the rating that made the badge. Student: GET /api/badges/mine | The badge is removed or recalculated | | |
| T10 | Notification on status change | Employer accepts an application. Student: GET /api/notifications | APPLICATION_UPDATE notification | | |
| T11 | Notification on badge | After T7, Student: GET /api/notifications | BADGE notification | | |
| T12 | Settings toggle stops notifications | Student: PUT /api/settings with notifyApplicationUpdates false. Employer accepts another application | No new notification for the student | | |
| T13 | Employer verification | Employer: POST /api/verification. Admin: PATCH /api/verification/{id}/approve. GET /api/jobs | Job responses show employerVerified true. Employer gets a VERIFICATION notification. Approving again returns 400 | | |
| T14 | Resume | Student: GET /api/resume/mine. Employer who got an application from the student: GET /api/resume/student/{id} | Counts, badges and experiences match. An employer with no application from that student gets 403 | | |
| T15 | Account deletion | Student with an application, rating, saved job and class: DELETE /api/users/me | 204. Their rows are gone from applications, ratings, experiences, saved_jobs, class_schedules, badges, students and users | | |
| T16 | New matching job notification | Employer posts a job with times. Check each student's notifications | Students without a clash get NEW_JOB. A student with a clash, or with new job notifications off, gets none | | |