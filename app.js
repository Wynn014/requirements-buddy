/* Kumpleto PH — shared state, rule-based engine, live-AI helper */
(function () {
  "use strict";

  var STORAGE_KEY = "reqbuddy-state-v1";
  var LIVE_FLAG_KEY = "reqbuddy-live-ok";

  function t(key, vars) {
    if (window.I18N && typeof I18N.t === "function") return I18N.t(key, vars);
    return key;
  }

  function purposeLabel(purpose) {
    return t("purpose." + (purpose || "iba pa"));
  }

  function joinAnd(parts) {
    var and = t("and");
    if (!parts || !parts.length) return "";
    if (parts.length === 1) return parts[0];
    return parts.slice(0, -1).join(", ") + " " + and + " " + parts[parts.length - 1];
  }


  var LABELS = {
    passport: "Passport",
    nbi: "NBI Clearance",
    philsys: "National ID",
    voter: "Voter Registration"
  };

  var AGENCY = {
    passport: "Department of Foreign Affairs",
    nbi: "NBI",
    philsys: "Philippine Statistics Authority",
    voter: "Commission on Elections"
  };

  var SOURCES = {
    passport: "https://www.passport.gov.ph",
    nbi: "https://clearance.nbi.gov.ph",
    philsys: "https://philsys.gov.ph",
    voter: "https://comelec.gov.ph"
  };

  var SOURCE_LABELS = {
    passport: "Official passport website",
    nbi: "Official NBI clearance website",
    philsys: "Official National ID website",
    voter: "Official voter registration website"
  };

  var CHECKLISTS = {
    passport: {
      new: [
        "Confirmed online appointment at passport.gov.ph (Courtesy Lane eligible applicants may not need an appointment — i-check sa official page)",
        "Personal appearance",
        "Accomplished application form (generated after you book, for regular applicants)",
        "Original and photocopy of PSA Certificate of Live Birth on security paper (Local Civil Registrar copy if the PSA copy is unreadable)",
        "If using a spouse's surname: original and photocopy of PSA Certificate of Marriage",
        "Any acceptable valid ID, original plus 1 photocopy (official list: consular.dfa.gov.ph/valid-ids-for-passport-application)"
      ],
      renewal: [
        "Confirmed online appointment at passport.gov.ph (Courtesy Lane eligible applicants may not need an appointment — i-check sa official page)",
        "Personal appearance",
        "Accomplished application form",
        "Current ePassport with a photocopy of the data page",
        "Original PSA-issued documents only if there is a change of name (for example Certificate of Marriage, annotated birth/marriage record, or Certificate of Death of spouse)",
        "Lost, mutilated, or unclaimed passport cases need extra documents and may include a ₱350 penalty — i-check sa official renewal page"
      ]
    },
    nbi: {
      new: [
        "Online registration and completed profile at clearance.nbi.gov.ph, plus the reference number or QR code",
        "Proof of payment / receipt (portal status must be PAID)",
        "Two (2) valid government-issued IDs, original and not expired (official examples: Passport, Driver's License, National ID, UMID, Postal ID, or a PSA Birth Certificate)",
        "Branch date and time chosen on the official portal (a paid transaction may have a grace period — i-check sa official page)",
        "First-time job seekers: original Barangay Certificate and signed Oath of Undertaking; use the official First-Time Job Seekers portal"
      ],
      renewal: [
        "If eligible, online renewal at clearance.nbi.gov.ph when a previous clearance was issued after 2014 and your personal details are unchanged (courier delivery may be available — i-check sa official portal)",
        "If you will visit a branch: reference number or QR code and proof of payment (PAID)",
        "Two (2) valid government-issued IDs, original and not expired",
        "Previous NBI clearance or NBI ID number, if the portal or branch asks for it"
      ]
    },
    philsys: {
      new: [
        "Walk in to any official National ID registration center listed on philsys.gov.ph (PSA Regional or Provincial Offices and other designated centers)",
        "Original primary supporting document: PSA Certificate of Live Birth AND one government-issued photo ID; OR Philippine passport/ePassport; OR GSIS/SSS UMID; OR LTO student permit or driver's license",
        "If you have no primary document: original secondary documents from the official list (philsys.gov.ph/supporting-documents/)"
      ],
      renewal: [
        "Do not register again. Visit a National ID Registration Center that offers updating services (list on philsys.gov.ph)",
        "Bring your existing National ID and supporting documents for the data you need to update",
        "Registered persons may also access the Digital National ID through the eGovPH app"
      ]
    },
    voter: {
      new: [
        "Eligibility (i-check RA 8189 / official COMELEC page): Filipino citizen, at least 18 years old on election day, and meets the residency rules",
        "Current period (COMELEC Resolution No. 11294, as of Dec 2026): 10 November 2026 to 30 July 2027, with listed holiday exceptions; some areas may start later — i-check sa official page",
        "File in person at the Office of the Election Officer of the city, district, or municipality where you reside; biometrics will be captured",
        "Valid government-issued ID (i-check official accepted IDs on comelec.gov.ph)",
        "Accomplished voter registration form (CEF-1; i-check kung saan ide-download o sasagutan sa opisina)"
      ],
      renewal: [
        "Existing voter record — use the correct transaction: transfer, reactivation, or correction of entries",
        "Current period (COMELEC Resolution No. 11294, as of Dec 2026): 10 November 2026 to 30 July 2027; some areas may start later — i-check sa official page",
        "File in person at the Office of the Election Officer (online filing, if any, is limited — i-check official COMELEC advisories)",
        "Valid government-issued ID (i-check official accepted IDs on comelec.gov.ph)"
      ]
    }
  };

  var STEPS = {
    passport: [
      "Mag-book ng appointment sa official site: passport.gov.ph (appointments are free to book; DFA says slots not made through that site are not legitimate).",
      "Ihanda ang core requirements para sa new adult application o adult ePassport renewal (consular.dfa.gov.ph/adult-new/ or /adult-renewal-epassport/).",
      "Magbayad ng official fee: Regular ₱950 o Expedite ₱1,200 (as of Dec 2026, DFA Passport FAQs). I-check ang total sa official payment screen.",
      "Pumunta sa DFA Aseana o sa pinili mong Consular Office/TOPS sa appointment date, dala ang originals at photocopies.",
      "Hintayin ang release: Regular 10 working days (NCR) / 12 working days (outside NCR); Expedite 5 working days (NCR) / 7 working days (outside NCR), as stated in the DFA FAQs — i-check the date given to you."
    ],
    nbi: [
      "Mag-register o mag-log in sa official portal: clearance.nbi.gov.ph, then complete your profile (spelling must match your IDs).",
      "Apply for clearance, choose the nearest official branch and schedule, then save the reference number or QR code.",
      "Magbayad: basic fee ₱130 plus e-payment charge (usually around ₱25–₱30 as of Dec 2026, nbi.gov.ph). Wait until the portal shows PAID.",
      "Pumunta sa branch with your reference number, proof of payment, and two (2) valid government-issued IDs for photo, fingerprints, and e-signature.",
      "Kung walang HIT, the clearance may be released at the center after biometrics. Kung may HIT, return on the date given (usually 5 to 10 working days, no extra payment) — i-check sa branch."
    ],
    philsys: [
      "Go to any official National ID registration center listed on philsys.gov.ph, bringing original supporting documents (PhilSys FAQ, last update 13 February 2026).",
      "Present a primary document if you have one, or secondary documents from the official list.",
      "Complete demographic and biometric capture at the center. Keep your transaction slip / Transaction Reference Number.",
      "After successful registration, the physical card, paper National ID, and Digital National ID (via eGovPH) are all valid proof of identity. Registration is free of any charge."
    ],
    voter: [
      "I-check ang current registration period on comelec.gov.ph. For the 8 May 2028 elections, COMELEC Resolution No. 11294 sets 10 November 2026 to 30 July 2027, with listed holiday exceptions.",
      "Pumunta sa Office of the Election Officer of the city, district, or municipality where you reside, during official hours.",
      "File the accomplished form (CEF-1), present a valid ID, and complete biometrics in person.",
      "For transfer, reactivation, or correction, use the matching transaction. Ingatan ang acknowledgement and follow official status updates."
    ]
  };

  var TIPS = {
    default: "I-double check lahat (requirements, bayad, schedule) sa official source link bago maglakad. Figures below are as of Dec 2026.",
    sabay: "Kung sabay-sabay, i-prepare muna ang shared IDs para isang beses mo lang hahanapin. I-double check pa rin ang fees at schedule sa official pages.",
    passport: "Processing time after your appointment (DFA Passport FAQs, as of Dec 2026): Regular 10 working days in NCR / 12 outside NCR; Expedite 5 working days in NCR / 7 outside NCR. I-check the release date given to you. Adult regular passports are valid for 10 years (RA 11983).",
    nbi: "If your name gets a HIT, NBI says you usually return after 5 to 10 working days, with no extra payment (nbi.gov.ph, as of Dec 2026). For the official photo, avoid sando, tank top, shorts, or slippers. Online renewal with courier may be available if your last clearance was issued after 2014 and your details are unchanged — i-check sa official portal.",
    philsys: "Registration is free of any charge (official PhilSys announcement, as of Dec 2026). The 13 Feb 2026 FAQ says to go to any official registration center with original documents. Huwag magbayad sa fixer.",
    voter: "Current continuing registration for the 8 May 2028 national and local elections: 10 November 2026 to 30 July 2027 (COMELEC Resolution No. 11294), with listed holiday exceptions. Some areas may start later — i-check sa official page before you go."
  };


  var MAIN_OFFICES = {
    passport: "Main: DFA Office of Consular Affairs (DFA Aseana), ASEANA Business Park, Pres. Diosdado Macapagal Blvd. cor. Bradco Ave., Brgy. Tambo, Parañaque City 1700 (as of Dec 2026, consular.dfa.gov.ph). Or piliin ang nearest DFA Consular Office or Temporary Offsite Passport Service — official lists: Consular Offices (COs) and TOPS on consular.dfa.gov.ph.",
    nbi: "Main clearance office: NBI Clearance Center, NBI Clearance Building, United Nations Avenue, Ermita, Manila 1000, Monday–Friday 7:00 AM–5:00 PM (as of Dec 2026, nbi.gov.ph/contact/). Or piliin ang nearest NBI clearance branch on the official portal (clearance.nbi.gov.ph) and office list (nbi.gov.ph/nbi-clearance-offices/).",
    philsys: "Walk in to any official National ID / PhilSys registration center, including PSA Regional and Provincial Offices and other designated centers listed on philsys.gov.ph (as of the 13 Feb 2026 PhilSys FAQ). Or nearest center: i-check the official list — do not use unofficial addresses.",
    voter: "File at the Office of the Election Officer (OEO) of the city, district, or municipality where you reside (COMELEC Resolution No. 11294). COMELEC central office: Palacio del Gobernador Bldg., Gen. Luna St., Intramuros, Manila. Confirm your local OEO on comelec.gov.ph."
  };

  var CITY_ALIASES = {
    qc: "quezon city",
    "q.c": "quezon city",
    "q.c.": "quezon city",
    quezon: "quezon city",
    "quezon city": "quezon city",
    manila: "manila",
    "city of manila": "manila",
    ncr: "manila",
    cebu: "cebu",
    "cebu city": "cebu",
    davao: "davao",
    "davao city": "davao",
    makati: "makati",
    "makati city": "makati"
  };

  var SHARE_GROUPS = [
    {
      id: "valid_id",
      label: "Valid government-issued ID",
      keywords: ["valid government-issued id", "two (2) valid government-issued", "acceptable valid id", "acceptable ids", "proof of identity", "accepted ids", "government-issued identification", "government-issued photo id"]
    },
    {
      id: "birth_cert",
      label: "PSA Certificate of Live Birth / proof of birth or citizenship",
      keywords: ["birth certificate", "psa certificate of live birth", "psa-issued certificate of live birth", "proof of citizenship", "identity and birth", "supporting documents for identity"]
    }
  ];

  var DETECT = [
    { id: "nbi", re: /\bnbi\b|n\.?\s*b\.?\s*i\.?|clearance/i },
    { id: "philsys", re: /philsys|phil\s*sys|phil[\s-]?id|national\s*id|pambansang\s*id|national\s*i\.?d\.?/i },
    { id: "passport", re: /passport|pasaporte|\bdfa\b/i },
    { id: "voter", re: /\bvoter|\bbotante|\bbumoto|\bboto\b|rehistro|rehistrad|comelec|pagboto|eleksiyon/i }
  ];

  var FEES = {
    passport: "As of Dec 2026 (DFA Passport FAQs, consular.dfa.gov.ph/passport-faq/): Regular ₱950; Expedite ₱1,200 (same for new and renewal in the Philippines). Lost or mutilated ePassport penalty: ₱350 on top of the processing fee. Any online convenience or courier charge: i-check the total on the official appointment/payment screen at passport.gov.ph.",
    nbi: "As of Dec 2026 (nbi.gov.ph/how-to-apply-nbi-clearance/ and nbi.gov.ph/citizens-charter/nbi-clearance/): Basic clearance fee ₱130, plus a minimal e-payment service charge, usually around ₱25–₱30 (i-check the exact total on clearance.nbi.gov.ph). Eligible first-time job seekers may get it free once under RA 11261 — use the official First-Time Job Seekers portal.",
    philsys: "As of Dec 2026 (official PhilSys announcement on philsys.gov.ph): Registration is free of any charge. Do not pay fixers. Fees for other documents you may need (for example a PSA birth certificate) are separate.",
    voter: "As of Dec 2026: no registration fee amount is published on the official COMELEC voter registration pages that we could confirm — i-check sa official page (comelec.gov.ph). Do not pay fixers."
  };
  var FEE = FEES;

  var PAGE_BACK = {
    index: null,
    chat: "index.html",
    guide: "chat.html",
    uploads: "chat.html",
    sabay: "index.html",
    about: "index.html"
  };

  var TULONG = {
    index: "Dito mo tatanong, sa Taglish, kung ano ang kailangan para sa passport, NBI clearance, National ID, o voter registration.",
    chat: "Dito kayo mag-uusap: sagutin ang dalawang tanong, sabihin ang siyudad mo, tapos bibigyan ka ng listahan at link sa opisyal na website.",
    guide: "Ito ang isang-pahinang gabay mo — pwedeng i-download o i-print, at laging naka-link sa opisyal na source.",
    uploads: "Dito mo ilalagay ang litrato ng documents mo. Naka-save lang sa device mo, hindi isinusong sa internet.",
    sabay: "Pumili ng dalawang transaksyon para makita ang pinagsamang listahan. Ang shared items ay may markang (pang-dalawa ✓).",
    about: "Ito ang maikling kuwento ng proyekto: ano ang problema, paano tumutulong ang bot, at bakit pwedeng pagkatiwalaan."
  };

  function defaultState() {
    return {
      messages: [],
      transactions: [],
      intakes: {},
      location: "",
      locationKey: "",
      sabay: false,
      backups: [],
      phase: "idle",
      qualifyAsks: 0,
      locateAsks: 0,
      lastPrompt: "",
      liveMode: false,
      pendingImages: [],
      updatedAt: Date.now()
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      var base = defaultState();
      Object.keys(base).forEach(function (k) {
        if (parsed[k] !== undefined) base[k] = parsed[k];
      });
      return base;
    } catch (e) {
      return defaultState();
    }
  }

  function saveState(state) {
    state.updatedAt = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* quota or private mode — keep going in memory */
    }
    return state;
  }

  var state = loadState();

  function detectTransactions(text) {
    var found = [];
    var t = String(text || "");
    DETECT.forEach(function (d) {
      if (d.re.test(t) && found.indexOf(d.id) === -1) found.push(d.id);
    });
    return found;
  }

  function detectKind(text) {
    var s = String(text || "").toLowerCase().trim();
    if (/^(new|renewal)$/.test(s)) return s;
    if (s.indexOf("kind:new") !== -1) return "new";
    if (s.indexOf("kind:renewal") !== -1) return "renewal";
    if (/\brenew(?:al|ing)?\b|i-?renew|\bluma\b|ulit|may dati|existing|update|papalit|already have|naa na|naa nay daan|usbon|second time/.test(s)) return "renewal";
    if (/\bnew\b|\bbago\b|bag-?o|\bunang?\b|\bfirst\b|first-time|wala pa|brand new|una pa/.test(s)) return "new";
    return null;
  }

  function detectPurpose(text) {
    var s = String(text || "").toLowerCase().trim();
    if (/^(trabaho|travel|school|iba pa)$/.test(s)) return s;
    if (s.indexOf("purpose:trabaho") !== -1 || s.indexOf("purpose:work") !== -1) return "trabaho";
    if (s.indexOf("purpose:travel") !== -1) return "travel";
    if (s.indexOf("purpose:school") !== -1) return "school";
    if (s.indexOf("purpose:iba") !== -1 || s.indexOf("purpose:other") !== -1) return "iba pa";
    if (/trabaho|\bwork\b|\bjob\b|employment|panginabuhi/.test(s)) return "trabaho";
    if (/travel|b[iy]ahe|abroad|trip|turismo/.test(s)) return "travel";
    if (/school|eskuwela|eskwela|eskwelahan|eskuylahan|aral|estudyante|\bstud/.test(s)) return "school";
    if (/iba pa|lain pa|\blain\b|\blain\b|other|personal|wala lang/.test(s)) return "iba pa";
    return null;
  }

  function wantsSabay(text) {
    var t = String(text || "").toLowerCase();
    return /sabay|dalawang trans|both|saka ang|at the same|dungan|together|two at once/.test(t);
  }

  function normalizeCity(text) {
    var t = String(text || "").toLowerCase().replace(/\s+/g, " ").trim();
    if (!t) return null;
    if (CITY_ALIASES[t]) return CITY_ALIASES[t];
    var keys = Object.keys(CITY_ALIASES);
    for (var i = 0; i < keys.length; i++) {
      if (t.indexOf(keys[i]) !== -1) return CITY_ALIASES[keys[i]];
    }
    return null;
  }

  function prettyCity(key, fallback) {
    if (!key) return fallback || "";
    return key.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  function kindLabel(kind) {
    return kind === "renewal" ? t("kind.renewal") : t("kind.new");
  }

  function feeText(tx) {
    if (tx && FEES[tx]) return FEES[tx];
    return "₱___ (i-check sa official page)";
  }

  function officeText(tx, locationKey, locationLabel) {
    var main = MAIN_OFFICES[tx];
    var place = locationLabel || t("place.yours");
    if (!main) return t("office.generic", { agency: AGENCY[tx] || "", place: place });
    if (place && place !== t("place.yours")) {
      return main + " For " + place + ", use the official list or portal to choose the nearest office or branch — we do not invent local branch addresses.";
    }
    return main;
  }

  function shareIdForItem(item) {
    var lower = item.toLowerCase();
    for (var i = 0; i < SHARE_GROUPS.length; i++) {
      var g = SHARE_GROUPS[i];
      for (var j = 0; j < g.keywords.length; j++) {
        if (lower.indexOf(g.keywords[j]) !== -1) return g.id;
      }
    }
    return null;
  }

  function checklistItems(tx, kind) {
    var k = kind === "renewal" ? "renewal" : "new";
    var list = (CHECKLISTS[tx] && CHECKLISTS[tx][k]) || [];
    return list.slice();
  }

  function allRequirementRows() {
    var rows = [];
    var seenShare = {};
    var sabay = state.sabay && state.transactions.length >= 2;
    state.transactions.forEach(function (tx) {
      var intake = state.intakes[tx] || {};
      var items = checklistItems(tx, intake.kind);
      items.forEach(function (item, idx) {
        var share = sabay ? shareIdForItem(item) : null;
        var shared = false;
        if (share) {
          if (seenShare[share]) {
            shared = true;
            return;
          }
          seenShare[share] = true;
          shared = true;
        }
        var id = tx + ":" + idx;
        if (share) id = "share:" + share;
        rows.push({
          id: id,
          tx: tx,
          index: idx,
          item: share ? shareLabel(share, item) : item,
          shared: shared && sabay
        });
      });
    });
    return rows;
  }

  function shareLabel(shareId, fallback) {
    for (var i = 0; i < SHARE_GROUPS.length; i++) {
      if (SHARE_GROUPS[i].id === shareId) return SHARE_GROUPS[i].label;
    }
    return fallback;
  }

  function isBackedUp(reqId) {
    return state.backups.some(function (b) { return b.reqId === reqId; });
  }

  function progress() {
    var rows = allRequirementRows();
    var total = rows.length;
    var done = rows.filter(function (r) { return isBackedUp(r.id); }).length;
    var pct = total ? Math.round((done / total) * 100) : 0;
    return { total: total, done: done, pct: pct, rows: rows };
  }

  function tipFor(tx) {
    if (tx && TIPS[tx]) return TIPS[tx];
    if (state.sabay && state.transactions.length >= 2) return TIPS.sabay;
    if (state.transactions && state.transactions.length === 1 && TIPS[state.transactions[0]]) {
      return TIPS[state.transactions[0]];
    }
    return TIPS.default;
  }

  function buildReplySections() {
    return state.transactions.map(function (tx) {
      var intake = state.intakes[tx] || {};
      return {
        tx: tx,
        label: LABELS[tx],
        kind: intake.kind || "new",
        purpose: intake.purpose || "iba pa",
        items: checklistItems(tx, intake.kind),
        fee: feeText(tx),
        office: officeText(tx, state.locationKey, state.location),
        source: SOURCES[tx],
        sourceLabel: SOURCE_LABELS[tx]
      };
    });
  }

  function formatLocalReply() {
    var sections = buildReplySections();
    var sabay = state.sabay && sections.length >= 2;
    var usedShare = {};
    var lines = [];
    var heads = (window.I18N && I18N.sectionHeaders) ? I18N.sectionHeaders() : {
      checklist: t("bot.header.checklist"),
      fee: t("bot.header.fee"),
      office: t("bot.header.office"),
      tip: t("bot.header.tip"),
      source: t("bot.header.source")
    };
    if (sabay) {
      lines.push(t("bot.bundleIntro", { names: joinAnd(sections.map(function (s) { return s.label; })) }));
      lines.push(t("bot.placeLine", { place: state.location || t("bot.placeUnknown") }));
      lines.push("");
    } else if (sections[0]) {
      lines.push(t("bot.guideIntro", {
        label: sections[0].label,
        kind: kindLabel(sections[0].kind),
        purpose: purposeLabel(sections[0].purpose)
      }));
      lines.push("");
    }
    sections.forEach(function (sec) {
      if (sabay) {
        lines.push(t("bot.secLine", {
          label: sec.label,
          kind: kindLabel(sec.kind),
          purpose: purposeLabel(sec.purpose)
        }));
      }
      lines.push(heads.checklist);
      sec.items.forEach(function (item) {
        var share = sabay ? shareIdForItem(item) : null;
        var text = item;
        if (share) {
          if (usedShare[share]) return;
          usedShare[share] = true;
          text = shareLabel(share, item) + " " + t("share.tag");
        }
        lines.push("• " + text);
      });
      lines.push(heads.fee + " " + sec.fee);
      lines.push(heads.office + " " + sec.office);
      lines.push(heads.source + " " + sec.source);
      lines.push("");
    });
    lines.push(heads.tip + " " + tipFor());
    lines.push("");
    lines.push(t("bot.offerGuide"));
    lines.push(t("bot.offerUpload"));
    lines.push(t("bot.youCan"));
    return lines.join("\n");
  }

  function qualifyQuestion() {
    var names = joinAnd(state.transactions.map(function (id) { return LABELS[id]; }));
    if (state.sabay && state.transactions.length >= 2) {
      return t("bot.qualifyBundle", { names: names });
    }
    return t("bot.qualifySingle", { names: names });
  }

  function locateQuestion() {
    return t("bot.locate");
  }

  function unclearQuestion() {
    return t("bot.unclear");
  }

  function applyDetectionsFromText(text) {
    var found = detectTransactions(text);
    var sabay = wantsSabay(text) || found.length >= 2;
    if (found.length) {
      if (sabay || state.phase === "idle") {
        state.transactions = found.slice(0, 2);
        state.sabay = state.transactions.length >= 2 || sabay;
        if (state.sabay && state.transactions.length === 1) {
          /* wait for second tx; still start qualify later */
        }
        if (state.phase === "idle") {
          state.qualifyAsks = 0;
          state.locateAsks = 0;
          state.lastPrompt = "";
        }
        state.transactions.forEach(function (tx) {
          if (!state.intakes[tx]) state.intakes[tx] = { kind: null, purpose: null };
        });
      }
    }
    var kind = detectKind(text);
    var purpose = detectPurpose(text);
    if (kind || purpose) {
      var targets = state.transactions.slice();
      if (state.sabay && targets.length >= 2) {
        /* If the message names a specific tx, apply only to that one */
        if (found.length === 1 && targets.indexOf(found[0]) !== -1) {
          targets = found;
        }
      }
      targets.forEach(function (tx) {
        if (!state.intakes[tx]) state.intakes[tx] = { kind: null, purpose: null };
        if (kind) state.intakes[tx].kind = kind;
        if (purpose) state.intakes[tx].purpose = purpose;
      });
    }
    var loc = normalizeCity(text);
    if (loc) {
      state.locationKey = loc;
      state.location = prettyCity(loc, text);
    } else if (state.phase === "locate" && text && !found.length && !kind && !purpose) {
      state.locationKey = "";
      state.location = String(text).trim();
    }
  }

  function intakesComplete() {
    if (!state.transactions.length) return false;
    return state.transactions.every(function (tx) {
      var i = state.intakes[tx];
      return i && i.kind && i.purpose;
    });
  }

  function missingIntake() {
    var missing = [];
    state.transactions.forEach(function (tx) {
      var i = state.intakes[tx] || {};
      if (!i.kind || !i.purpose) missing.push(tx);
    });
    return missing;
  }

  function fillMissingDefaults() {
    state.transactions.forEach(function (tx) {
      if (!state.intakes[tx]) state.intakes[tx] = { kind: null, purpose: null };
      if (!state.intakes[tx].kind) state.intakes[tx].kind = "new";
      if (!state.intakes[tx].purpose) state.intakes[tx].purpose = "trabaho";
    });
  }

  function nextQualifyQuestion() {
    var missingKind = state.transactions.some(function (tx) {
      var i = state.intakes[tx] || {};
      return !i.kind;
    });
    var missingPurpose = state.transactions.some(function (tx) {
      var i = state.intakes[tx] || {};
      return !i.purpose;
    });
    var names = joinAnd(state.transactions.map(function (id) { return LABELS[id]; }));
    if (missingKind && missingPurpose) return qualifyQuestion();
    if (missingKind) return t("bot.askKind", { names: names });
    if (missingPurpose) return t("bot.askPurpose", { names: names });
    return null;
  }

  function advancePhase() {
    if (!state.transactions.length) {
      state.phase = "idle";
      return unclearQuestion();
    }
    if (state.sabay && state.transactions.length < 2) {
      state.phase = "idle";
      return t("bot.needSecond");
    }
    if (!intakesComplete()) {
      state.phase = "qualify";
      var q = nextQualifyQuestion();
      var asks = state.qualifyAsks || 0;
      if (asks >= 2 || (q && state.lastPrompt && q === state.lastPrompt)) {
        fillMissingDefaults();
      } else {
        state.qualifyAsks = asks + 1;
        state.lastPrompt = q;
        return q;
      }
    }
    if (!state.location) {
      state.phase = "locate";
      var lq = locateQuestion();
      var locAsks = state.locateAsks || 0;
      if (locAsks >= 1 || (state.lastPrompt && state.lastPrompt === lq)) {
        state.location = state.location || t("place.yours");
        state.locationKey = state.locationKey || "";
      } else {
        state.locateAsks = locAsks + 1;
        state.lastPrompt = lq;
        return lq;
      }
    }
    state.phase = "done";
    state.lastPrompt = "";
    return formatLocalReply();
  }

  function pushMessage(role, text, extra) {
    var msg = { role: role, text: text, at: Date.now() };
    if (extra) {
      Object.keys(extra).forEach(function (k) { msg[k] = extra[k]; });
    }
    state.messages.push(msg);
    return msg;
  }

  function handleUserText(text, opts) {
    opts = opts || {};
    var trimmed = String(text || "").trim();
    if (!trimmed && !(opts.images && opts.images.length)) {
      return {
        ok: false,
        error: t("bot.noQuestion")
      };
    }
    if (trimmed) {
      applyDetectionsFromText(trimmed);
    }
    if (opts.images && opts.images.length) {
      /* backups tagged later or auto as untagged */
    }
    if (/^(progress|status|anong kulang)/i.test(trimmed)) {
      var p = progress();
      var reply = progressText(p);
      pushMessage("user", trimmed);
      pushMessage("bot", reply);
      saveState(state);
      return { ok: true, reply: reply, state: state };
    }
    var reply;
    if (!opts.skipAdvance) {
      reply = advancePhase();
    } else {
      reply = formatLocalReply();
    }
    if (trimmed && !opts.silentUser) {
      pushMessage("user", trimmed, opts.images ? { hasImages: true } : null);
    }
    pushMessage("bot", reply, { card: state.phase === "done" });
    saveState(state);
    return { ok: true, reply: reply, state: state };
  }

  function progressText(p) {
    var lines = [];
    state.transactions.forEach(function (tx) {
      var rows = p.rows.filter(function (r) { return r.tx === tx || (r.shared && r.id.indexOf("share:") === 0); });
      /* count items belonging to this tx from checklist, shared counted once overall already in p */
    });
    lines.push(t("bot.progress", { done: p.done, total: p.total, pct: p.pct }));
    p.rows.forEach(function (r) {
      var mark = isBackedUp(r.id) ? "✅" : "⬜";
      lines.push(mark + " " + r.item + (r.shared ? " " + t("share.tag") : ""));
    });
    var next = p.rows.find(function (r) { return !isBackedUp(r.id); });
    if (next) lines.push("\n" + t("bot.nextUpload", { item: next.item }));
    else if (p.total) lines.push("\n" + t("bot.backupDone"));
    else lines.push(t("bot.noList"));
    return lines.join("\n");
  }

  function setKindPurpose(kind, purpose, tx) {
    var targets = tx ? [tx] : state.transactions.slice();
    targets.forEach(function (id) {
      if (!state.intakes[id]) state.intakes[id] = { kind: null, purpose: null };
      if (kind) state.intakes[id].kind = kind;
      if (purpose) state.intakes[id].purpose = purpose;
    });
    saveState(state);
  }

  function setLocation(label) {
    var key = normalizeCity(label);
    state.locationKey = key || "";
    state.location = key ? prettyCity(key, label) : String(label || "").trim();
    saveState(state);
  }

  function startTransactions(ids, sabay) {
    state.transactions = (ids || []).slice(0, 2);
    state.sabay = !!sabay || state.transactions.length >= 2;
    state.intakes = {};
    state.transactions.forEach(function (tx) {
      state.intakes[tx] = { kind: null, purpose: null };
    });
    state.phase = state.transactions.length ? "qualify" : "idle";
    state.qualifyAsks = 0;
    state.locateAsks = 0;
    state.lastPrompt = "";
    state.location = state.location || "";
    saveState(state);
  }

  function addBackup(reqId, fileName, dataUrl, label) {
    var id = "bk-" + Date.now() + "-" + Math.random().toString(16).slice(2);
    state.backups.push({
      id: id,
      reqId: reqId,
      fileName: fileName || "larawan",
      dataUrl: dataUrl,
      label: label || reqId,
      at: Date.now()
    });
    saveState(state);
    return id;
  }

  function removeBackup(id) {
    state.backups = state.backups.filter(function (b) { return b.id !== id; });
    saveState(state);
  }

  function buildGuideText() {
    var sections = buildReplySections();
    if (!sections.length) {
      return t("guide.noTx");
    }
    var lines = [];
    lines.push(t("guide.docTitle"));
    lines.push(t("guide.sheetTagline"));
    lines.push("");
    if (state.location) lines.push(t("guide.place") + " " + state.location);
    lines.push(t("guide.feeOfficeNote"));
    lines.push("");
    var usedShare = {};
    var sabay = state.sabay && sections.length >= 2;
    sections.forEach(function (sec, idx) {
      if (idx) lines.push("----------------------------------------");
      lines.push(sec.label.toUpperCase());
      lines.push(t("guide.type") + " " + kindLabel(sec.kind) + " · " + t("guide.for") + " " + purposeLabel(sec.purpose));
      lines.push("");
      lines.push(t("guide.stepsHead"));
      (STEPS[sec.tx] || []).forEach(function (s, i) {
        lines.push((i + 1) + ". " + s);
      });
      lines.push("");
      lines.push(t("guide.needsHead"));
      sec.items.forEach(function (item) {
        var share = sabay ? shareIdForItem(item) : null;
        var text = item;
        if (share) {
          if (usedShare[share]) return;
          usedShare[share] = true;
          text = shareLabel(share, item) + " " + t("share.tag");
        }
        lines.push("- " + text);
      });
      lines.push("");
      lines.push(t("guide.feeHead"));
      lines.push(sec.fee);
      lines.push("");
      lines.push(t("guide.officeHead"));
      lines.push(sec.office);
      lines.push("");
      lines.push(t("guide.tipHead"));
      lines.push("- " + tipFor());
      lines.push("- Magdala ng photocopies at originals.");
      lines.push("");
      lines.push(t("guide.sourceHead"));
      lines.push(sec.sourceLabel + ": " + sec.source);
      lines.push("");
    });
    lines.push("Demo for the Grokbot hackathon · Fees and offices: always check the official page.");
    return lines.join("\n");
  }

  function downloadText(filename, text) {
    var blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function applyDemo(name) {
    var s = defaultState();
    if (name === "nbi") {
      s.transactions = ["nbi"];
      s.sabay = false;
      s.intakes = { nbi: { kind: "new", purpose: "trabaho" } };
      s.location = "Quezon City";
      s.locationKey = "quezon city";
      s.phase = "done";
      s.messages = [
        { role: "user", text: "paano kumuha ng NBI clearance", at: 1 },
        { role: "bot", text: "Sige, NBI Clearance.\n\nDalawang tanong lang:\n1. Bago pa lang, o renewal?\n2. Para saan — trabaho, travel, school, o iba pa?", at: 2 },
        { role: "user", text: "Bago, para sa trabaho", at: 3 },
        { role: "bot", text: "Salamat. Saang city o barangay ka? Para ma-point kita sa opisina — i-check pa rin natin sa official page.", at: 4 },
        { role: "user", text: "Quezon City", at: 5 }
      ];
      state = s;
      var reply = formatLocalReply();
      pushMessage("bot", reply, { card: true });
      saveState(state);
      return state;
    }
    if (name === "sabay") {
      s.transactions = ["nbi", "philsys"];
      s.sabay = true;
      s.intakes = {
        nbi: { kind: "new", purpose: "trabaho" },
        philsys: { kind: "new", purpose: "trabaho" }
      };
      s.location = "Quezon City";
      s.locationKey = "quezon city";
      s.phase = "done";
      state = s;
      var reply2 = formatLocalReply();
      s.messages = [
        { role: "user", text: "NBI at National ID sabay, para sa trabaho", at: 1 },
        { role: "bot", text: reply2, card: true, at: 2 }
      ];
      saveState(state);
      return state;
    }
    if (name === "reset") {
      state = defaultState();
      saveState(state);
      return state;
    }
    return state;
  }

  /* ---------- Live AI ---------- */
  function cfg() {
    return window.REQBUDDY_CONFIG || {};
  }

  function hasDirectKey() {
    return !!(cfg().API_KEY && String(cfg().API_KEY).trim());
  }

  function isNetlifyHost() {
    try {
      var host = location.hostname || "";
      return /netlify\.app$/.test(host) || /netlify\.com$/.test(host) || host.indexOf("netlify") !== -1;
    } catch (e) {
      return false;
    }
  }

  function isStaticHost() {
    try {
      var proto = location.protocol || "";
      var host = location.hostname || "";
      if (proto === "file:") return true;
      if (/github\.io$/.test(host)) return true;
      if (isNetlifyHost()) return false;
      return true;
    } catch (e) {
      return true;
    }
  }

  function proxyFailedBefore() {
    try { return sessionStorage.getItem("reqbuddy-proxy-fail") === "1"; } catch (e) { return false; }
  }

  function markProxyFailed() {
    try { sessionStorage.setItem("reqbuddy-proxy-fail", "1"); } catch (e) {}
  }

  function proxyUrl() {
    var u = (cfg().PROXY_URL || "").trim();
    if (!u) return "";
    if (typeof location === "undefined" || location.protocol === "file:") return "";
    if (proxyFailedBefore()) return "";
    return u;
  }

  function shouldTryLive() {
    if (window.REQBUDDY_FORCE_OFFLINE) return false;
    if (hasDirectKey()) return true;
    if (proxyFailedBefore()) return false;
    if (isStaticHost()) return false;
    return !!proxyUrl();
  }

  function friendlyAiFail() {
    return t("bot.aiFail");
  }

  function toApiMessages(userText, images) {
    var sys = window.SYSTEM_PROMPT || "You are the Kumpleto PH assistant, a helpful Taglish government-transaction assistant.";
    if (window.I18N && typeof I18N.languagePromptAddOn === "function") sys += I18N.languagePromptAddOn();
    var msgs = [{ role: "system", content: sys }];
    /* compact history */
    var hist = state.messages.slice(-12);
    hist.forEach(function (m) {
      msgs.push({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text || ""
      });
    });
    var content;
    if (images && images.length) {
      content = [{ type: "text", text: userText || t("bot.sentPhoto") }];
      images.forEach(function (img) {
        content.push({ type: "image_url", image_url: { url: img.dataUrl } });
      });
    } else {
      content = userText;
    }
    msgs.push({ role: "user", content: content });
    return msgs;
  }

  function callChatApi(messages) {
    var c = cfg();
    var body = {
      model: c.MODEL || "grok-3-mini",
      messages: messages,
      temperature: 0.3,
      api_base: c.API_BASE || "https://api.x.ai/v1"
    };
    var url;
    var headers = { "Content-Type": "application/json" };
    var proxy = proxyUrl();
    if (proxy) {
      url = proxy;
    } else if (hasDirectKey()) {
      url = String(c.API_BASE || "https://api.x.ai/v1").replace(/\/$/, "") + "/chat/completions";
      headers.Authorization = "Bearer " + String(c.API_KEY).trim();
      body = { model: body.model, messages: body.messages, temperature: body.temperature };
    } else {
      return Promise.reject(new Error("no_config"));
    }
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var waitMs = (proxy && !isNetlifyHost() && !hasDirectKey()) ? 2500 : 20000;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, waitMs);
    return fetch(url, {
      method: "POST",
      headers: headers,
      body: JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) {
        if (proxy) markProxyFailed();
        throw new Error("bad_status");
      }
      return res.json();
    }).then(function (data) {
      var text = data && data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content
        : "";
      if (!text) throw new Error("empty");
      return text;
    }).catch(function (err) {
      clearTimeout(timer);
      if (proxy) markProxyFailed();
      throw err;
    });
  }

  function sendWithAiOrFallback(userText, images, meta) {
    meta = meta || {};
    if (meta.kind || meta.purpose) {
      setKindPurpose(meta.kind || null, meta.purpose || null);
    }
    if (meta.location) setLocation(meta.location);
    applyDetectionsFromText(userText || "");
    if (images && images.length) {
      /* mark later via UI tag; keep images on the user message */
    }
    pushMessage("user", userText || t("bot.sentPhoto"), images && images.length ? { hasImages: true } : null);
    saveState(state);

    if (!shouldTryLive()) {
      state.liveMode = false;
      var local = advancePhase();
      pushMessage("bot", local, { card: state.phase === "done" });
      saveState(state);
      return Promise.resolve({ ok: true, reply: local, live: false, fallback: false, state: state });
    }

    var msgs = toApiMessages(userText, images);
    /* toApiMessages already included the user message we just pushed — avoid duplicating.
       Rebuild without the last user since we add it with images. */
    state.messages.pop();
    var apiMsgs = toApiMessages(userText, images);
    pushMessage("user", userText || t("bot.sentPhoto"), images && images.length ? { hasImages: true } : null);

    return callChatApi(apiMsgs).then(function (text) {
      state.liveMode = true;
      /* keep local phase in sync so guide/uploads work */
      advancePhase();
      /* Don't push the local reply; use the live one. If now done, mark card. */
      /* advancePhase doesn't push; good. But it might have changed phase. */
      /* We popped nothing else. */
      /* Wait: advancePhase is pure besides state fields — good. */
      pushMessage("bot", text, { card: state.phase === "done", live: true });
      saveState(state);
      try { sessionStorage.setItem(LIVE_FLAG_KEY, "1"); } catch (e) {}
      return { ok: true, reply: text, live: true, fallback: false, state: state };
    }).catch(function () {
      state.liveMode = false;
      var localReply = advancePhase();
      var note = friendlyAiFail();
      pushMessage("bot", note + "\n\n" + localReply, { card: state.phase === "done", fallback: true });
      saveState(state);
      return { ok: true, reply: localReply, live: false, fallback: true, notice: note, state: state };
    });
  }

  /* ---------- UI helpers ---------- */
  function el(id) { return document.getElementById(id); }

  function showError(message) {
    var box = el("error-box");
    if (!box) return;
    box.textContent = message;
    box.classList.add("is-visible");
  }

  function clearError() {
    var box = el("error-box");
    if (!box) return;
    box.textContent = "";
    box.classList.remove("is-visible");
  }

  function bindTulong(page) {
    var btn = el("btn-tulong");
    var panel = el("tulong-panel");
    if (!btn || !panel) return;
    function setHelp() {
      panel.textContent = t("tulong." + page);
    }
    setHelp();
    if (btn.getAttribute("data-bound") !== "1") {
      btn.setAttribute("data-bound", "1");
      btn.addEventListener("click", function () {
        var open = !panel.classList.contains("is-open");
        panel.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
    return setHelp;
  }

  function bindVoice(inputEl, btnEl) {
    if (!inputEl || !btnEl) return;
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) {
      btnEl.hidden = true;
      return;
    }
    btnEl.hidden = false;
    var rec = null;
    var usingFallback = false;
    function start() {
      rec = new Rec();
      var preferred = (window.I18N && I18N.speechLang) ? I18N.speechLang() : "fil-PH";
      var fallback = (window.I18N && I18N.speechFallback) ? I18N.speechFallback() : "fil-PH";
      rec.lang = usingFallback ? fallback : preferred;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = function (ev) {
        var said = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : "";
        if (said) {
          inputEl.value = (inputEl.value ? inputEl.value + " " : "") + said;
          inputEl.dispatchEvent(new Event("input"));
        }
        btnEl.classList.remove("is-listening");
        btnEl.setAttribute("aria-pressed", "false");
      };
      rec.onerror = function (ev) {
        btnEl.classList.remove("is-listening");
        btnEl.setAttribute("aria-pressed", "false");
        if (!usingFallback && ev && (ev.error === "language-not-supported" || ev.error === "service-not-allowed")) {
          usingFallback = true;
          try { start(); } catch (e) { /* hide if still failing */ }
          return;
        }
        if (ev && ev.error === "not-allowed") {
          showError(t("chat.errorMicDenied"));
        } else if (ev && ev.error !== "aborted" && ev.error !== "no-speech") {
          showError(t("chat.errorMicHear"));
        }
      };
      rec.onend = function () {
        btnEl.classList.remove("is-listening");
        btnEl.setAttribute("aria-pressed", "false");
      };
      try {
        rec.start();
        btnEl.classList.add("is-listening");
        btnEl.setAttribute("aria-pressed", "true");
      } catch (e) {
        btnEl.hidden = true;
      }
    }
    btnEl.addEventListener("click", function () {
      if (btnEl.classList.contains("is-listening") && rec) {
        try { rec.stop(); } catch (e) {}
        return;
      }
      start();
    });
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function linkify(text) {
    var esc = escapeHtml(text);
    return esc.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
  }

  function renderMessages(container) {
    if (!container) return;
    container.innerHTML = "";
    state.messages.forEach(function (m) {
      var div = document.createElement("div");
      div.className = "bubble " + (m.role === "user" ? "user" : "bot");
      var who = document.createElement("div");
      who.className = "meta";
      who.textContent = m.role === "user" ? t("chat.you") : "Kumpleto PH";
      var body = document.createElement("div");
      body.innerHTML = linkify(m.text || "");
      div.appendChild(who);
      div.appendChild(body);
      container.appendChild(div);
    });
    container.scrollTop = container.scrollHeight;
  }

  function renderReplyCard(container) {
    if (!container) return;
    if (state.phase !== "done" || !state.transactions.length) {
      container.hidden = true;
      container.innerHTML = "";
      return;
    }
    container.hidden = false;
    var sections = buildReplySections();
    var sabay = state.sabay && sections.length >= 2;
    var usedShare = {};
    var heads = (window.I18N && I18N.sectionHeaders) ? I18N.sectionHeaders() : null;
    function headLabel(s) {
      return String(s || "").replace(/^\S+\s*/, "").replace(/:$/, "");
    }
    var html = "<h2>" + escapeHtml(t("chat.replyTitle")) + "</h2>";
    if (state.location) {
      html += "<p class='meta-row'><strong>" + escapeHtml(t("chat.location")) + "</strong> " + escapeHtml(state.location) + "</p>";
    }
    sections.forEach(function (sec) {
      html += "<h3>" + escapeHtml(sec.label) + " — " + escapeHtml(kindLabel(sec.kind)) + ", " + escapeHtml(t("chat.forPurpose", { purpose: purposeLabel(sec.purpose) })) + "</h3>";
      html += "<p class='label'>" + escapeHtml(heads ? headLabel(heads.checklist) : t("guide.needs")) + "</p><ul class='checklist'>";
      sec.items.forEach(function (item) {
        var share = sabay ? shareIdForItem(item) : null;
        var text = item;
        if (share) {
          if (usedShare[share]) return;
          usedShare[share] = true;
          text = shareLabel(share, item);
        }
        html += "<li><span class='mark'>•</span><span>" + escapeHtml(text);
        if (share) html += " <span class='shared-tag'>" + escapeHtml(t("share.tag")) + "</span>";
        html += "</span></li>";
      });
      html += "</ul>";
      html += "<p class='meta-row'><strong>" + escapeHtml(t("guide.fee")) + "</strong> " + escapeHtml(sec.fee) + "</p>";
      html += "<p class='meta-row'><strong>" + escapeHtml(t("guide.office")) + "</strong> " + escapeHtml(sec.office) + "</p>";
      html += "<p class='meta-row'><strong>" + escapeHtml(t("guide.source")) + "</strong> <a href='" + escapeHtml(sec.source) + "' target='_blank' rel='noopener noreferrer'>🔗 " + escapeHtml(sec.sourceLabel) + "</a></p>";
    });
    html += "<p class='meta-row'><strong>" + escapeHtml(t("guide.tip")) + "</strong> " + escapeHtml(tipFor()) + "</p>";
    container.innerHTML = html;
  }

  function renderProgress(trackEl, labelEl) {
    var p = progress();
    if (labelEl) {
      labelEl.textContent = p.total
        ? t("uploads.progress", { done: p.done, total: p.total, pct: p.pct })
        : t("uploads.progressNone");
    }
    if (trackEl) {
      var fill = trackEl.querySelector(".progress-fill") || trackEl;
      if (fill.classList.contains("progress-fill") || fill !== trackEl) {
        fill.style.width = p.pct + "%";
      } else {
        fill.style.width = p.pct + "%";
      }
    }
    return p;
  }

  function updateModeBadge(badge) {
    if (!badge) return;
    var live = !!state.liveMode;
    badge.textContent = live ? t("chat.badgeLive") : t("chat.badgeOffline");
    badge.className = "badge " + (live ? "live" : "offline");
    badge.hidden = false;
  }

  function initShell(page) {
    if (window.I18N) {
      I18N.bindLangButton();
      if (I18N.hasLang()) I18N.apply(document);
    }
    var refreshHelp = bindTulong(page);
    var back = el("btn-back");
    if (back) {
      var href = PAGE_BACK[page];
      if (!href) {
        back.setAttribute("aria-disabled", "true");
        back.setAttribute("tabindex", "-1");
        back.href = "index.html";
      } else {
        back.href = href;
      }
    }
    document.querySelectorAll(".sitenav a[data-page]").forEach(function (a) {
      if (a.getAttribute("data-page") === page) a.setAttribute("aria-current", "page");
    });
    window.addEventListener("rb:langchange", function () {
      if (window.I18N) I18N.apply(document);
      if (refreshHelp) refreshHelp();
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(new Error("read")); };
      reader.readAsDataURL(file);
    });
  }


  function feeForPdf(sec) {
    var raw = (sec && sec.fee) ? sec.fee : feeText(sec && sec.tx);
    return pdfSafeText(String(raw).replace(/₱/g, "PHP "));
  }

  function pdfSafeText(text) {
    var s = String(text == null ? "" : text);
    s = s.replace(/₱/g, "PHP ");
    s = s.replace(/\((?:for both|pang-dalawa|para sa duha)\s*[✓✔✅☑*]\)/gi, "(shared)");
    s = s.replace(/[✓✔✅☑]/g, "*");
    s = s.replace(/[“”«»]/g, '"');
    s = s.replace(/[‘’]/g, "'");
    s = s.replace(/…/g, "...");
    s = s.replace(/[^\u0009\u000A\u000D\u0020-\u007E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/g, "");
    return s;
  }

  function guidePdfFilename() {
    var sections = buildReplySections();
    var map = { nbi: "nbi-clearance", passport: "passport", philsys: "national-id", voter: "voter-registration" };
    var slug = "guide";
    if (sections.length === 1) slug = map[sections[0].tx] || sections[0].tx;
    else if (sections.length >= 2) slug = "sabay";
    return "kumpleto-ph-guide-" + slug + ".pdf";
  }

  function ensureJsPdf() {
    if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
      s.async = true;
      s.onload = function () {
        if (window.jspdf && window.jspdf.jsPDF) resolve(window.jspdf.jsPDF);
        else reject(new Error("jsPDF missing after load"));
      };
      s.onerror = function () { reject(new Error("jsPDF failed to load")); };
      document.head.appendChild(s);
    });
  }

  function savePdfDoc(doc, filename) {
    filename = filename || "kumpleto-ph-guide.pdf";
    var origCreate = document.createElement.bind(document);
    var held = [];
    document.createElement = function (tag) {
      var el = origCreate(tag);
      if (String(tag).toLowerCase() === "a") {
        el.style.display = "none";
        try { document.body.appendChild(el); } catch (e) {}
        held.push(el);
      }
      return el;
    };
    try {
      doc.save(filename);
    } catch (err) {
      var url = null;
      try { url = doc.output("bloburl"); } catch (e2) { throw err; }
      var opened = null;
      try { opened = window.open(url, "_blank"); } catch (e3) { opened = null; }
      if (!opened) throw err;
    } finally {
      document.createElement = origCreate;
      if (!held.length) {
        var fallbackUrl = doc.output("bloburl");
        var a = origCreate("a");
        a.href = fallbackUrl;
        a.download = filename;
        a.rel = "noopener";
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        held.push(a);
      }
      setTimeout(function () {
        held.forEach(function (el) {
          try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) {}
        });
      }, 8000);
    }
  }

  function buildGuidePdfDoc() {
    return ensureJsPdf().then(function (JsPDF) {
      var doc = new JsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
      var pageW = doc.internal.pageSize.getWidth();
      var pageH = doc.internal.pageSize.getHeight();
      var margin = 48;
      var navy = [0, 26, 77];
      var blue = [0, 56, 168];
      var footerH = 56;
      var y = 0;
      function cleanHead(s) {
        var raw = pdfSafeText(String(s || "").trim());
        raw = raw.replace(/^[^\w]+/, "").trim();
        if (raw && raw.charAt(raw.length - 1) !== ":") raw += ":";
        return raw;
      }
      var rawHeads = (window.I18N && I18N.sectionHeaders) ? I18N.sectionHeaders() : {
        checklist: t("bot.header.checklist"),
        fee: t("bot.header.fee"),
        office: t("bot.header.office"),
        tip: t("bot.header.tip"),
        source: t("bot.header.source")
      };
      var heads = {
        checklist: cleanHead(rawHeads.checklist),
        fee: cleanHead(rawHeads.fee),
        office: cleanHead(rawHeads.office),
        tip: cleanHead(rawHeads.tip),
        source: cleanHead(rawHeads.source)
      };

      function pdfLines(text, width) {
        return doc.splitTextToSize(pdfSafeText(text), width);
      }

      function drawHeader() {
        doc.setFillColor.apply(doc, navy);
        doc.rect(0, 0, pageW, 78, "F");
        doc.setFillColor(255, 255, 255);
        doc.circle(margin + 16, 39, 16, "F");
        doc.setTextColor.apply(doc, navy);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.text("K", margin + 16, 44.5, { align: "center" });
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(18);
        doc.text("Kumpleto PH", margin + 40, 34);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.text(pdfSafeText(t("brand.tagline") || ""), margin + 40, 52);
      }

      function ensureSpace(h) {
        var limit = pageH - footerH - 10;
        if (y + h <= limit) return;
        if (y <= 102) return;
        doc.addPage();
        drawHeader();
        y = 102;
      }

      function writeParagraph(text, size, leading, color, font) {
        doc.setFont("helvetica", font || "normal");
        doc.setFontSize(size);
        if (color) doc.setTextColor.apply(doc, color);
        var lines = pdfLines(text, pageW - margin * 2);
        var block = lines.length * leading;
        ensureSpace(block);
        doc.text(lines, margin, y);
        y += block;
      }

      function drawChecklist(title, items, sabayUsed) {
        ensureSpace(28);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor.apply(doc, navy);
        var titleLines = pdfLines(title, pageW - margin * 2);
        doc.text(titleLines, margin, y);
        y += titleLines.length * 18 + 6;
        (items || []).forEach(function (item, idx) {
          var text = item;
          if (sabayUsed) {
            var share = shareIdForItem(item);
            if (share) {
              if (sabayUsed[share]) return;
              sabayUsed[share] = true;
              text = shareLabel(share, item) + " " + t("share.tag");
            }
          }
          var body = (idx + 1) + ".  " + pdfSafeText(text);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(13.5);
          var wrapped = pdfLines(body, pageW - margin * 2 - 28);
          var block = wrapped.length * 19;
          ensureSpace(block + 8);
          doc.setDrawColor.apply(doc, navy);
          doc.setLineWidth(1);
          doc.rect(margin, y - 11, 12, 12);
          doc.setTextColor(25, 25, 35);
          doc.text(wrapped, margin + 20, y);
          y += block + 8;
        });
        y += 6;
      }

      drawHeader();
      y = 102;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor.apply(doc, navy);
      doc.text(pdfSafeText(t("pdf.title")), margin, y);
      y += 24;
      var dateStr = new Date().toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(12);
      doc.setTextColor(80, 86, 98);
      doc.text(pdfSafeText(t("pdf.generated", { date: dateStr })), margin, y);
      y += 20;
      if (state.location) {
        writeParagraph(t("guide.place") + " " + state.location, 13.5, 20, [30, 30, 40], "normal");
        y += 6;
      }

      var sections = buildReplySections();
      if (!sections.length) {
        writeParagraph(t("guide.noTx"), 14, 20, [30, 30, 40], "normal");
      }

      var sabay = state.sabay && sections.length >= 2;
      sections.forEach(function (sec) {
        ensureSpace(40);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(18);
        doc.setTextColor.apply(doc, blue);
        doc.text(pdfSafeText(sec.label), margin, y);
        y += 22;
        writeParagraph(
          t("guide.type") + " " + kindLabel(sec.kind) + "  ·  " + t("guide.for") + " " + purposeLabel(sec.purpose),
          13.5,
          20,
          [30, 30, 40],
          "normal"
        );
        y += 10;

        var lists = [];
        if (sec.tx === "nbi") {
          var currentKind = sec.kind === "renewal" ? "renewal" : "new";
          var otherKind = currentKind === "new" ? "renewal" : "new";
          lists.push({
            title: t("pdf.current") + " — " + kindLabel(currentKind),
            items: checklistItems("nbi", currentKind)
          });
          lists.push({
            title: (otherKind === "renewal" ? t("pdf.ifRenewal") : t("pdf.ifNew")) + " — " + kindLabel(otherKind),
            items: checklistItems("nbi", otherKind)
          });
        } else {
          lists.push({ title: heads.checklist, items: sec.items });
        }
        var usedShare = sabay ? {} : null;
        lists.forEach(function (list) {
          drawChecklist(list.title, list.items, usedShare);
        });

        ensureSpace(36);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor.apply(doc, navy);
        doc.text(pdfSafeText(String(heads.fee)), margin, y);
        y += 18;
        writeParagraph(feeForPdf(sec), 13.5, 20, [25, 25, 35], "normal");
        y += 10;

        ensureSpace(36);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor.apply(doc, navy);
        doc.text(pdfSafeText(String(heads.office)), margin, y);
        y += 18;
        writeParagraph(sec.office || "", 13.5, 20, [25, 25, 35], "normal");
        y += 10;

        var tip = tipFor(sec.tx);
        var tipBody = pdfSafeText(String(heads.tip) + "  " + String(tip || ""));
        doc.setFont("helvetica", "normal");
        doc.setFontSize(13);
        var tipLines = pdfLines(tipBody, pageW - margin * 2 - 24);
        var boxH = tipLines.length * 18 + 22;
        ensureSpace(boxH + 10);
        doc.setFillColor(232, 238, 248);
        doc.roundedRect(margin, y, pageW - margin * 2, boxH, 8, 8, "F");
        doc.setTextColor.apply(doc, navy);
        doc.text(tipLines, margin + 12, y + 18);
        y += boxH + 16;

        ensureSpace(40);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.setTextColor.apply(doc, navy);
        doc.text(pdfSafeText(String(heads.source)), margin, y);
        y += 18;
        var src = sec.source || "";
        var srcLabel = pdfSafeText(sec.sourceLabel || src);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(13);
        doc.setTextColor.apply(doc, blue);
        if (src) doc.textWithLink(srcLabel, margin, y, { url: src });
        else doc.text(srcLabel, margin, y);
        y += 16;
        if (src && src !== srcLabel) {
          doc.setFontSize(11);
          doc.textWithLink(pdfSafeText(src), margin, y, { url: src });
          y += 16;
        }
        y += 14;
      });

      var pages = doc.internal.getNumberOfPages();
      var disc = pdfSafeText(t("pdf.footer"));
      for (var i = 1; i <= pages; i++) {
        doc.setPage(i);
        doc.setDrawColor(0, 56, 168);
        doc.setLineWidth(0.7);
        doc.line(margin, pageH - footerH, pageW - margin, pageH - footerH);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(70, 74, 86);
        var lines = pdfLines(disc, pageW - margin * 2 - 70);
        doc.text(lines, margin, pageH - 40);
        doc.setTextColor.apply(doc, navy);
        doc.text(pdfSafeText(t("pdf.page", { n: String(i), total: String(pages) })), pageW - margin, pageH - 28, { align: "right" });
      }

      return doc;
    });
  }

  function buildGuidePdfBlob() {
    return buildGuidePdfDoc().then(function (doc) {
      return doc.output("blob");
    });
  }

  function downloadGuidePdf() {
    return buildGuidePdfDoc().then(function (doc) {
      savePdfDoc(doc, guidePdfFilename());
      return doc.output("blob");
    });
  }

  window.RB = {
    LABELS: LABELS,
    SOURCES: SOURCES,
    SOURCE_LABELS: SOURCE_LABELS,
    STEPS: STEPS,
    TIPS: TIPS,
    FEE: FEE,
    FEES: FEES,
    MAIN_OFFICES: MAIN_OFFICES,
    get state() { return state; },
    set state(v) { state = v; saveState(state); },
    loadState: function () { state = loadState(); return state; },
    saveState: function () { return saveState(state); },
    defaultState: defaultState,
    detectTransactions: detectTransactions,
    detectKind: detectKind,
    detectPurpose: detectPurpose,
    wantsSabay: wantsSabay,
    normalizeCity: normalizeCity,
    prettyCity: prettyCity,
    kindLabel: kindLabel,
    checklistItems: checklistItems,
    allRequirementRows: allRequirementRows,
    shareIdForItem: shareIdForItem,
    isBackedUp: isBackedUp,
    progress: progress,
    buildReplySections: buildReplySections,
    formatLocalReply: formatLocalReply,
    handleUserText: handleUserText,
    sendWithAiOrFallback: sendWithAiOrFallback,
    shouldTryLive: shouldTryLive,
    setKindPurpose: setKindPurpose,
    setLocation: setLocation,
    startTransactions: startTransactions,
    addBackup: addBackup,
    removeBackup: removeBackup,
    buildGuideText: buildGuideText,
    downloadText: downloadText,
    downloadGuidePdf: downloadGuidePdf,
    buildGuidePdfDoc: buildGuidePdfDoc,
    buildGuidePdfBlob: buildGuidePdfBlob,
    guidePdfFilename: guidePdfFilename,
    pdfSafeText: pdfSafeText,
    applyDemo: applyDemo,
    applyDetectionsFromText: applyDetectionsFromText,
    advancePhase: advancePhase,
    intakesComplete: intakesComplete,
    initShell: initShell,
    bindVoice: bindVoice,
    showError: showError,
    clearError: clearError,
    renderMessages: renderMessages,
    renderReplyCard: renderReplyCard,
    renderProgress: renderProgress,
    updateModeBadge: updateModeBadge,
    readFileAsDataUrl: readFileAsDataUrl,
    escapeHtml: escapeHtml,
    feeText: feeText,
    officeText: officeText,
    tipFor: tipFor,
    t: t,
    purposeLabel: purposeLabel
  };
})();
