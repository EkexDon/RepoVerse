# Personas and Journeys

## Personas

| Persona | Need | Primary value |
| --- | --- | --- |
| Student / job seeker | Explain growth and showcase projects | Shareable visual narrative and portfolio highlights |
| OSS maintainer | Understand project momentum | Repository health, contributors, releases, and activity story |
| Indie builder | Track an evolving body of work | Fast project exploration and comeback motivation |
| Engineering leader / recruiter | Evaluate public work respectfully | Contextual project view, not a reductive score |
| Profile viewer | Discover what someone builds | Fast, accessible exploration without sign-in |

## Core journeys

### Discover and enter

1. Visitor lands on the cinematic home page.
2. They select **Enter Universe** or explore a public profile.
3. The landing scene transitions spatially; an accessible skip-animation option is always present.
4. Visitor sees a concise value proposition and a GitHub connection CTA.

### Connect GitHub and consent

1. User selects **Continue with GitHub**.
2. GitForge explains requested scopes, what is stored, visibility defaults, and deletion controls.
3. OAuth returns to `/onboarding/sync`; user may leave while background work continues.
4. A progress view names sync stages without revealing private repository names to bystanders.

### First universe

1. Completed sync creates profile aggregates and repository objects.
2. User enters a guided galaxy with a short legend and keyboard help.
3. Selecting a planet opens a compact preview; selecting **Explore repository** starts a camera/detail transition.
4. User can tune quality, motion, and sound from the scene menu.

### Explore a repository

1. User selects a repository from galaxy, list, or command palette.
2. Detail view shows project story, health/context signals, language mix, timeline, branches, releases, and outbound GitHub link.
3. User can return to the galaxy without losing selection/camera context.
4. Missing or unavailable data is named plainly with a retry time when applicable.

### Share a profile

1. User opens visibility settings or share action.
2. They review the public projection: profile fields, selected repositories, and hidden/private content.
3. They enable a slugged profile and copy a canonical link/image.
4. A viewer sees the 2D or 3D experience based on device capability.

### Return after sync

1. A scheduled or webhook-triggered sync updates aggregates.
2. A subtle activity pulse appears on next visit with an accessible textual changelog.
3. User can inspect changes, retry failures, or revoke access.

## Deferred journeys

Comparison, AI insight generation, social interaction, challenges, and organization onboarding are documented as post-v1 because they introduce fairness, moderation, consent, and cost requirements.
