export const config = {
  appName: "Mission Manager",
  portalUrl: "https://www.arcgis.com",
  oauthAppId: "2eURPxapfMdaZiS7",
  webMapItemId: "",
  demoMode: true,
  services: {
    operations: "",
    teams: "",
    memberships: "",
    tasks: "",
    reports: "",
    communications: "",
    events: "",
    currentPresence: "",
    trackHistory: "",
    geofences: ""
  },
  workflowManager: {
    itemId: "",
    url: "",
    jobTemplateId: ""
  },
  velocity: {
    streamLayerUrl: "",
    currentStateLayerUrl: "",
    trackHistoryLayerUrl: "",
    eventLayerUrl: ""
  },
  map: {
    center: [-117.185, 34.055],
    zoom: 10,
    basemap: "dark-gray-vector"
  },
  freshness: {
    presenceStaleSeconds: 120,
    operationalPictureSeconds: 60
  }
};
