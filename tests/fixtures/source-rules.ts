// Results of the source's own booking rules and zone offsets for Europe/Madrid on Example Studio's two weeks, run by a
// copy of that code outside the package (see SOURCE.md). Generated; do not edit.
export const closedDays = {"regular":[0,1],"quiet":[0,1]};

export const days = [
  {
    "now": "2026-03-02T10:00:00Z",
    "today": "2026-03-02",
    "earliest": "2026-03-03",
    "firstRegular": "2026-03-03",
    "firstQuiet": "2026-03-03"
  },
  {
    "now": "2026-03-02T22:59:00Z",
    "today": "2026-03-02",
    "earliest": "2026-03-03",
    "firstRegular": "2026-03-03",
    "firstQuiet": "2026-03-03"
  },
  {
    "now": "2026-03-02T23:00:00Z",
    "today": "2026-03-03",
    "earliest": "2026-03-04",
    "firstRegular": "2026-03-04",
    "firstQuiet": "2026-03-04"
  },
  {
    "now": "2026-03-07T10:00:00Z",
    "today": "2026-03-07",
    "earliest": "2026-03-08",
    "firstRegular": "2026-03-10",
    "firstQuiet": "2026-03-10"
  },
  {
    "now": "2026-03-28T23:30:00Z",
    "today": "2026-03-29",
    "earliest": "2026-03-30",
    "firstRegular": "2026-03-31",
    "firstQuiet": "2026-03-31"
  },
  {
    "now": "2026-10-24T22:30:00Z",
    "today": "2026-10-25",
    "earliest": "2026-10-26",
    "firstRegular": "2026-10-27",
    "firstQuiet": "2026-10-27"
  },
  {
    "now": "2026-12-31T23:30:00Z",
    "today": "2027-01-01",
    "earliest": "2027-01-02",
    "firstRegular": "2027-01-02",
    "firstQuiet": "2027-01-02"
  },
  {
    "now": "2026-07-03T21:59:00Z",
    "today": "2026-07-03",
    "earliest": "2026-07-04",
    "firstRegular": "2026-07-04",
    "firstQuiet": "2026-07-04"
  }
];

export const checks = [
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "09:29",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "09:30",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "10:59",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "11:00",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "13:29",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "13:30",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "15:59",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "16:00",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "18:59",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "19:00",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "19:29",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "19:30",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-04",
    "time": "08:29",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-04",
    "time": "08:30",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-04",
    "time": "12:00",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-04",
    "time": "16:29",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-04",
    "time": "16:30",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-07",
    "time": "08:59",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-07",
    "time": "09:00",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-07",
    "time": "12:59",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-07",
    "time": "13:00",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-07",
    "time": "13:59",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-07",
    "time": "14:00",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-08",
    "time": "12:00",
    "result": {
      "ok": false,
      "code": "CLOSED_DAY"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-09",
    "time": "12:00",
    "result": {
      "ok": false,
      "code": "CLOSED_DAY"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-02",
    "time": "18:00",
    "result": {
      "ok": false,
      "code": "TOO_SOON"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-01",
    "time": "12:00",
    "result": {
      "ok": false,
      "code": "TOO_SOON"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-02-30",
    "time": "10:00",
    "result": {
      "ok": false,
      "code": "INVALID_FORMAT"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-3",
    "time": "10:00",
    "result": {
      "ok": false,
      "code": "INVALID_FORMAT"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "9:30",
    "result": {
      "ok": false,
      "code": "INVALID_FORMAT"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "24:00",
    "result": {
      "ok": false,
      "code": "INVALID_FORMAT"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "10:60",
    "result": {
      "ok": false,
      "code": "INVALID_FORMAT"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-13-01",
    "time": "10:00",
    "result": {
      "ok": false,
      "code": "INVALID_FORMAT"
    }
  },
  {
    "schedule": "regular",
    "now": "2026-03-02T10:00:00Z",
    "date": "2027-01-05",
    "time": "10:00",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "09:29",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "09:30",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "10:59",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "11:00",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "13:29",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "13:30",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "15:59",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "16:00",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "18:59",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "19:00",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "19:29",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "19:30",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-04",
    "time": "08:29",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-04",
    "time": "08:30",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-04",
    "time": "12:00",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-04",
    "time": "16:29",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-04",
    "time": "16:30",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-07",
    "time": "08:59",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-07",
    "time": "09:00",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-07",
    "time": "12:59",
    "result": {
      "ok": true
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-07",
    "time": "13:00",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-07",
    "time": "13:59",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-07",
    "time": "14:00",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-08",
    "time": "12:00",
    "result": {
      "ok": false,
      "code": "CLOSED_DAY"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-09",
    "time": "12:00",
    "result": {
      "ok": false,
      "code": "CLOSED_DAY"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-02",
    "time": "18:00",
    "result": {
      "ok": false,
      "code": "TOO_SOON"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-01",
    "time": "12:00",
    "result": {
      "ok": false,
      "code": "TOO_SOON"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-02-30",
    "time": "10:00",
    "result": {
      "ok": false,
      "code": "INVALID_FORMAT"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-3",
    "time": "10:00",
    "result": {
      "ok": false,
      "code": "INVALID_FORMAT"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "9:30",
    "result": {
      "ok": false,
      "code": "INVALID_FORMAT"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "24:00",
    "result": {
      "ok": false,
      "code": "INVALID_FORMAT"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-03-03",
    "time": "10:60",
    "result": {
      "ok": false,
      "code": "INVALID_FORMAT"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2026-13-01",
    "time": "10:00",
    "result": {
      "ok": false,
      "code": "INVALID_FORMAT"
    }
  },
  {
    "schedule": "quiet",
    "now": "2026-03-02T10:00:00Z",
    "date": "2027-01-05",
    "time": "10:00",
    "result": {
      "ok": false,
      "code": "OUTSIDE_HOURS"
    }
  }
];

export const instants = [
  {
    "date": "2026-01-15",
    "time": "10:00",
    "instant": "2026-01-15T09:00:00.000Z"
  },
  {
    "date": "2026-07-15",
    "time": "10:00",
    "instant": "2026-07-15T08:00:00.000Z"
  },
  {
    "date": "2026-03-29",
    "time": "01:59",
    "instant": "2026-03-29T00:59:00.000Z"
  },
  {
    "date": "2026-03-29",
    "time": "02:30",
    "instant": "2026-03-29T01:30:00.000Z"
  },
  {
    "date": "2026-03-29",
    "time": "03:00",
    "instant": "2026-03-29T01:00:00.000Z"
  },
  {
    "date": "2026-03-29",
    "time": "10:00",
    "instant": "2026-03-29T08:00:00.000Z"
  },
  {
    "date": "2026-10-25",
    "time": "01:59",
    "instant": "2026-10-24T23:59:00.000Z"
  },
  {
    "date": "2026-10-25",
    "time": "03:00",
    "instant": "2026-10-25T02:00:00.000Z"
  },
  {
    "date": "2026-10-25",
    "time": "10:00",
    "instant": "2026-10-25T09:00:00.000Z"
  },
  {
    "date": "2026-12-31",
    "time": "23:30",
    "instant": "2026-12-31T22:30:00.000Z"
  }
];

export const weekdays = [
  {
    "date": "2026-03-01",
    "day": 0
  },
  {
    "date": "2026-03-02",
    "day": 1
  },
  {
    "date": "2026-03-07",
    "day": 6
  },
  {
    "date": "2026-03-29",
    "day": 0
  },
  {
    "date": "2026-10-25",
    "day": 0
  },
  {
    "date": "2028-02-29",
    "day": 2
  },
  {
    "date": "2026-12-31",
    "day": 4
  }
];

export const offsets = [
  {
    "date": "2026-01-15",
    "offset": "+01:00"
  },
  {
    "date": "2026-03-28",
    "offset": "+01:00"
  },
  {
    "date": "2026-03-29",
    "offset": "+02:00"
  },
  {
    "date": "2026-07-15",
    "offset": "+02:00"
  },
  {
    "date": "2026-10-24",
    "offset": "+02:00"
  },
  {
    "date": "2026-10-25",
    "offset": "+01:00"
  }
];
