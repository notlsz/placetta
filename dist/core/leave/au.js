// Written by dev/leave.py. Dates from github.com/vacanza/holidays (MIT).
export default {
  y: 2027, leave: 20, first: 'NSW',
  days: [["2026-12-25", {"en": "Christmas Day"}], ["2026-12-26", {"en": "Boxing Day"}], ["2026-12-28", {"en": "Boxing Day"}], ["01-01", {"en": "New Year's Day"}], ["01-26", {"en": "Australia Day"}], ["03-26", {"en": "Good Friday"}], ["03-27", {"en": "Easter Saturday"}], ["03-28", {"en": "Easter Sunday"}], ["03-29", {"en": "Easter Monday"}], ["04-25", {"en": "ANZAC Day"}], ["04-26", {"en": "ANZAC Day"}], ["06-14", {"en": "King's Birthday"}], ["10-04", {"en": "Labour Day"}], ["12-25", {"en": "Christmas Day"}], ["12-26", {"en": "Boxing Day"}], ["12-27", {"en": "Christmas Day"}], ["12-28", {"en": "Boxing Day"}], ["2028-01-01", {"en": "New Year's Day"}], ["2028-01-03", {"en": "New Year's Day"}]],
  near: {"Australia/Melbourne": "VIC", "Australia/Brisbane": "QLD", "Australia/Lindeman": "QLD", "Australia/Perth": "WA", "Australia/Adelaide": "SA", "Australia/Hobart": "TAS", "Australia/Darwin": "NT"},
  subs: {
    "NSW": ["New South Wales", [], []],
    "VIC": ["Victoria", [["03-08", {"en": "Labour Day"}], ["09-24", {"en": "Friday before the AFL Grand Final"}], ["11-02", {"en": "Melbourne Cup Day"}]], ["04-26", "10-04"]],
    "QLD": ["Queensland", [["05-03", {"en": "Labour Day"}]], ["04-25", "06-14"]],
    "WA": ["Western Australia", [["03-01", {"en": "Labour Day"}], ["06-07", {"en": "Western Australia Day"}], ["09-27", {"en": "King's Birthday"}]], ["03-27", "06-14", "10-04"]],
    "SA": ["South Australia", [["03-08", {"en": "Adelaide Cup Day"}]], ["04-26"]],
    "TAS": ["Tasmania", [["03-08", {"en": "Eight Hours Day"}]], ["2026-12-26", "03-27", "04-26", "10-04", "12-26", "2028-01-01"]],
    "ACT": ["ACT", [["03-08", {"en": "Canberra Day"}], ["05-31", {"en": "Reconciliation Day"}]], ["04-25"]],
    "NT": ["Northern Territory", [["05-03", {"en": "May Day"}], ["08-02", {"en": "Picnic Day"}]], ["04-25", "10-04"]],
  },
};
