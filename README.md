# Mission Manager

A public-facing, Mission-inspired operational coordination interface for **ArcGIS Online**. The application uses the visual language and interaction patterns of the Resource Asset Management reference application while establishing a separate command-center workflow for missions, teams, tasks, reports, communications, live tracking, and after-action review.

> This is an independent ArcGIS Online application, not ArcGIS Mission and not a Mission Server client.

## Live application

After the first GitHub Pages deployment:

**https://jonpedder.github.io/Mission/**

## Current prototype

The public site is a functional front-end prototype with:

- ArcGIS operational map and demo graphics
- Mission Analyst map tools for point, line, and polygon sketches; freehand participant selection; operational buffers; nearest-participant search; coordinate capture; distance and area measurement; home extent; address search; bookmarks; basemap switching; layer control; and legend display
- Durable application-owned Mission Map Tools graphics layer and synchronized participant/map actions
- Mission selection and filtering
- Team presence
- Layer visibility controls
- Mission activity feed
- Bottom-docked Chats, Tasks, and Reports workspace that preserves the operational map above it
- Mission-capable task input for title, type, priority, status, due date, member/team assignees, point/address, required report, attachments, description, and notes
- Mission-capable report input for report type, severity, title, observation time, operational status, point/address, narrative, integer response, category, recommended action, and image attachments
- Create-mission, task, and report dialogs
- Live and after-action time modes
- Full mission-planning workspace with overview, capabilities, members, teams, operational map, geofences, task types, reports, materials, automations, Dashboard, templates, validation, and activation readiness
- Workflow Manager task and approval patterns
- Velocity feed health, track, stale-location, and geofence-event patterns
- Report channels for Survey123, QuickCapture, Field Maps, and custom forms
- Synchronized after-action map, timeline, tracks, outcomes, time playback, analyst notes, and event CSV export
- ArcGIS Online OAuth sign-in using the registered public client ID
- Responsive command-center layout
- Keyboard focus and accessible labels
- Configuration placeholders for hosted feature services, WebMaps, Workflow Manager, and ArcGIS Velocity

The repository intentionally starts in `demoMode` so the public page can be evaluated without exposing private services or credentials.

## Target ArcGIS Online architecture

| Capability | System of record |
|---|---|
| Identity, groups, WebMaps, sharing | ArcGIS Online |
| Missions, teams, reports, communications, geofences | Hosted feature services and related tables |
| Formal task assignment, approvals, escalation, audit | ArcGIS Workflow Manager |
| Live feeds, tracks, geofence events, stale-device analytics | ArcGIS Velocity |
| Operational interface | ArcGIS Maps SDK for JavaScript + Calcite-compatible design tokens |

### Recommended hosted feature-service model

- `Operations`
- `Teams`
- `Memberships`
- `CurrentPresence`
- `TrackHistory`
- `Tasks`
- `TaskEvents`
- `ReportDefinitions`
- `Reports`
- `CommunicationThreads`
- `Messages`
- `OperationalEvents`
- `Geofences`
- `Materials`

Use GlobalIDs, relationship classes, editor tracking, appropriate indexes, hosted feature-layer views, and attachments only where required.

## Configuration

Edit [`src/config.js`](src/config.js):

```js
export const config = {
  portalUrl: "https://www.arcgis.com",
  oauthAppId: "YOUR_REGISTERED_APP_ID",
  webMapItemId: "YOUR_WEBMAP_ITEM_ID",
  demoMode: false,
  services: {
    operations: "FEATURE_LAYER_URL",
    teams: "FEATURE_LAYER_URL",
    tasks: "FEATURE_LAYER_URL",
    reports: "FEATURE_LAYER_URL",
    communications: "FEATURE_LAYER_URL",
    events: "FEATURE_LAYER_URL",
    currentPresence: "VELOCITY_CURRENT_STATE_URL",
    trackHistory: "VELOCITY_HISTORY_URL"
  },
  workflowManager: {
    itemId: "WORKFLOW_ITEM_ID",
    url: "WORKFLOW_SERVICE_URL",
    jobTemplateId: "JOB_TEMPLATE_ID"
  },
  velocity: {
    streamLayerUrl: "STREAM_LAYER_URL",
    currentStateLayerUrl: "CURRENT_STATE_URL",
    trackHistoryLayerUrl: "TRACK_HISTORY_URL",
    eventLayerUrl: "EVENT_LAYER_URL"
  }
};
```

Never commit API keys, tokens, client secrets, Workflow Manager credentials, or signed URLs. Register the GitHub Pages callback URL in the ArcGIS Online OAuth application:

```text
https://jonpedder.github.io/Mission/
```

## Integration rules

1. **Workflow Manager owns formal job state.** The Tasks layer should expose a map-friendly operational summary linked by Workflow Manager job ID, not a second competing workflow engine.
2. **Velocity owns real-time processing, not business records.** Use it for incoming observations, tracks, current state, geofences, and events.
3. **Feature services own durable operational records.** Messages, reports, teams, geofences, materials, and event history belong in application-owned services.
4. **The WebMap owns map composition.** Operational layer order, saved renderers, popups, visibility, and bookmarks should be configured in the WebMap.
5. **Authorization must be enforced on writes.** UI visibility is not authorization. Use secured services, views, portal groups, and a backend or supported workflow endpoint when record-level checks are needed.

## Local development

The application is static and has no build step. Serve the repository over HTTP:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`. Opening `index.html` directly with `file://` is not supported for ES modules.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` deploys the repository root whenever `main` is updated.

## Style guide

The visual system follows the provided reference application:

- Dark navy operational surfaces
- Gold primary actions and active states
- Compact command-strip metrics
- Three-pane command-center layout
- High-contrast mission states
- Explicit loading, empty, stale, and disconnected-state patterns
- Accessible focus states and keyboard navigation

Reference:

- https://jonpedder.github.io/resource-asset-management/index.html
- https://jonpedder.github.io/resource-asset-management/approval.html?v=20261028-2

## Next implementation phases

1. Provision the hosted feature-service schema and layer views.
2. Create the operational WebMap and saved visualization.
3. Register the ArcGIS Online OAuth application.
4. Connect mission and membership queries.
5. Create Workflow Manager job templates and task synchronization.
6. Configure Velocity feeds, real-time analytics, current-state outputs, track history, and geofence events.
7. Add secure report and attachment edits.
8. Add the field/mobile application.
9. Add automated accessibility, authorization, offline, and failure-state tests.

## License

No license has been selected yet. Add an approved repository license before accepting external contributions.
