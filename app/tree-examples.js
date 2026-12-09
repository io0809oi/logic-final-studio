/* Replayed and graded by the same tableau verifier as student work. */
globalThis.TREE_EXAMPLES = {
  "tree-14-1": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∀x)Lxe","~Lae"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["Lae"]],"term":"a"},
          {"kind":"close","branch":1,"row":3,"other":2}
        ]
      }
    }
  },
  "tree-14-2": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∃x)Fx","~Fa"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"ex","groups":[["Fb"]],"term":"b"},
          {"kind":"open","branch":1},
          {"kind":"model","branch":1,"model":{"domain":["1","2"],"constants":{"a":"1","b":"2"},"functions":{},"predicates":{"F":[["2"]]}}}
        ]
      }
    }
  },
  "tree-14-3": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["((∀x)Lxe ∨ (∀x)~Lxa)","~Lae","~~(∃x)Lxa"],
        "actions": [
          {"kind":"expand","branch":1,"row":3,"rule":"nn","groups":[["(∃x)Lxa"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["Lba"]],"term":"b"},
          {"kind":"expand","branch":1,"row":1,"rule":"or","groups":[["(∀x)Lxe"],["(∀x)~Lxa"]]},
          {"kind":"expand","branch":2,"row":6,"rule":"all","groups":[["Lae"]],"term":"a"},
          {"kind":"close","branch":2,"row":8,"other":2},
          {"kind":"expand","branch":3,"row":7,"rule":"all","groups":[["~Lba"]],"term":"b"},
          {"kind":"close","branch":3,"row":9,"other":5}
        ]
      }
    }
  },
  "tree-14-4": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∀x)(Lxe ∨ ~Lxa)","~Lae","~~(∃x)Lxa"],
        "actions": [
          {"kind":"expand","branch":1,"row":3,"rule":"nn","groups":[["(∃x)Lxa"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["Lba"]],"term":"b"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(Lee ∨ ~Lea)"]],"term":"e"},
          {"kind":"expand","branch":1,"row":6,"rule":"or","groups":[["Lee"],["~Lea"]]},
          {"kind":"expand","branch":3,"row":1,"rule":"all","groups":[["(Lae ∨ ~Laa)"]],"term":"a"},
          {"kind":"expand","branch":3,"row":9,"rule":"or","groups":[["Lae"],["~Laa"]]},
          {"kind":"expand","branch":5,"row":1,"rule":"all","groups":[["(Lbe ∨ ~Lba)"]],"term":"b"},
          {"kind":"expand","branch":5,"row":12,"rule":"or","groups":[["Lbe"],["~Lba"]]},
          {"kind":"open","branch":6},
          {"kind":"model","branch":6,"model":{"domain":["1","2"],"constants":{"e":"1","a":"1","b":"2"},"functions":{},"predicates":{"L":[["2","1"]]}}}
        ]
      }
    }
  },
  "tree-14-5": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∃x)Fx","~~(∃x)~Fx"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"ex","groups":[["Fa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":2,"rule":"nn","groups":[["(∃x)~Fx"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["~Fb"]],"term":"b"},
          {"kind":"open","branch":1},
          {"kind":"model","branch":1,"model":{"domain":["1","2"],"constants":{"a":"1","b":"2"},"functions":{},"predicates":{"F":[["1"]]}}}
        ]
      }
    }
  },
  "tree-14-6": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∀x)(Gx ∨ Hx)","~(~(∃x)~Gx ∨ ~(∃x)~Hx)"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nor","groups":[["~~(∃x)~Gx","~~(∃x)~Hx"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"nn","groups":[["(∃x)~Gx"]]},
          {"kind":"expand","branch":1,"row":5,"rule":"ex","groups":[["~Ga"]],"term":"a"},
          {"kind":"expand","branch":1,"row":4,"rule":"nn","groups":[["(∃x)~Hx"]]},
          {"kind":"expand","branch":1,"row":7,"rule":"ex","groups":[["~Hb"]],"term":"b"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(Ga ∨ Ha)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":9,"rule":"or","groups":[["Ga"],["Ha"]]},
          {"kind":"expand","branch":3,"row":1,"rule":"all","groups":[["(Gb ∨ Hb)"]],"term":"b"},
          {"kind":"expand","branch":3,"row":12,"rule":"or","groups":[["Gb"],["Hb"]]},
          {"kind":"open","branch":4},
          {"kind":"model","branch":4,"model":{"domain":["1","2"],"constants":{"a":"2","b":"1"},"functions":{},"predicates":{"G":[["1"]],"H":[["2"]]}}}
        ]
      }
    }
  },
  "tree-14-7": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(~(∀x)Px → (∃x)Qx)","~((∃x)~Qx → ~(∀x)~Px)"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nimp","groups":[["(∃x)~Qx","~~(∀x)~Px"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["~Qa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":4,"rule":"nn","groups":[["(∀x)~Px"]]},
          {"kind":"expand","branch":1,"row":1,"rule":"imp","groups":[["~~(∀x)Px"],["(∃x)Qx"]]},
          {"kind":"expand","branch":3,"row":8,"rule":"ex","groups":[["Qb"]],"term":"b"},
          {"kind":"expand","branch":3,"row":6,"rule":"all","groups":[["~Pa"]],"term":"a"},
          {"kind":"expand","branch":3,"row":6,"rule":"all","groups":[["~Pb"]],"term":"b"},
          {"kind":"open","branch":3},
          {"kind":"model","branch":3,"model":{"domain":["1","2"],"constants":{"a":"2","b":"1"},"functions":{},"predicates":{"P":[],"Q":[["1"]]}}}
        ]
      }
    }
  },
  "tree-14-8": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∀x)(Px → Qx)","(∃x)Px","~(∃x)Qx"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"ex","groups":[["Pa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"nex","groups":[["(∀x)~Qx"]]},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(Pa → Qa)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":6,"rule":"imp","groups":[["~Pa"],["Qa"]]},
          {"kind":"close","branch":2,"row":7,"other":4},
          {"kind":"expand","branch":3,"row":5,"rule":"all","groups":[["~Qa"]],"term":"a"},
          {"kind":"close","branch":3,"row":9,"other":8}
        ]
      }
    }
  },
  "tree-14-9": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∀x)(Px ∨ Qx)","~((∀x)Px ∨ (∀x)Qx)"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nor","groups":[["~(∀x)Px","~(∀x)Qx"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"nall","groups":[["(∃x)~Px"]]},
          {"kind":"expand","branch":1,"row":5,"rule":"ex","groups":[["~Pa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":4,"rule":"nall","groups":[["(∃x)~Qx"]]},
          {"kind":"expand","branch":1,"row":7,"rule":"ex","groups":[["~Qb"]],"term":"b"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(Pa ∨ Qa)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":9,"rule":"or","groups":[["Pa"],["Qa"]]},
          {"kind":"expand","branch":3,"row":1,"rule":"all","groups":[["(Pb ∨ Qb)"]],"term":"b"},
          {"kind":"expand","branch":3,"row":12,"rule":"or","groups":[["Pb"],["Qb"]]},
          {"kind":"open","branch":4},
          {"kind":"model","branch":4,"model":{"domain":["1","2"],"constants":{"a":"2","b":"1"},"functions":{},"predicates":{"P":[["1"]],"Q":[["2"]]}}}
        ]
      }
    }
  },
  "tree-14-10": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["((∃x)Px & (∃x)Qx)","~(∃x)(Px & Qx)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"and","groups":[["(∃x)Px","(∃x)Qx"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["Pa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["Qb"]],"term":"b"},
          {"kind":"expand","branch":1,"row":2,"rule":"nex","groups":[["(∀x)~(Px & Qx)"]]},
          {"kind":"expand","branch":1,"row":7,"rule":"all","groups":[["~(Pa & Qa)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":8,"rule":"nand","groups":[["~Pa"],["~Qa"]]},
          {"kind":"expand","branch":3,"row":7,"rule":"all","groups":[["~(Pb & Qb)"]],"term":"b"},
          {"kind":"expand","branch":3,"row":11,"rule":"nand","groups":[["~Pb"],["~Qb"]]},
          {"kind":"open","branch":4},
          {"kind":"model","branch":4,"model":{"domain":["1","2"],"constants":{"a":"1","b":"2"},"functions":{},"predicates":{"P":[["1"]],"Q":[["2"]]}}}
        ]
      }
    }
  },
  "tree-14-11": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∃x)(Lxa ⇔ Lex)","(∀x)Lxa","~(∃x)Lex"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"ex","groups":[["(Lba ⇔ Leb)"]],"term":"b"},
          {"kind":"expand","branch":1,"row":3,"rule":"nex","groups":[["(∀x)~Lex"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"iff","groups":[["Lba","Leb"],["~Lba","~Leb"]]},
          {"kind":"expand","branch":2,"row":5,"rule":"all","groups":[["~Leb"]],"term":"b"},
          {"kind":"close","branch":2,"row":10,"other":7},
          {"kind":"expand","branch":3,"row":2,"rule":"all","groups":[["Lba"]],"term":"b"},
          {"kind":"close","branch":3,"row":11,"other":8}
        ]
      }
    }
  },
  "tree-14-12": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∃x)(∃y)((∀z)Lzx → Lxy)","~(∃x)(∃y)Lxy"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"ex","groups":[["(∃y)((∀z)Lza → Lay)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["((∀z)Lza → Lab)"]],"term":"b"},
          {"kind":"expand","branch":1,"row":2,"rule":"nex","groups":[["(∀x)~(∃y)Lxy"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"imp","groups":[["~(∀z)Lza"],["Lab"]]},
          {"kind":"expand","branch":2,"row":6,"rule":"nall","groups":[["(∃z)~Lza"]]},
          {"kind":"expand","branch":2,"row":8,"rule":"ex","groups":[["~Lca"]],"term":"c"},
          {"kind":"expand","branch":2,"row":5,"rule":"all","groups":[["~(∃y)Lay"]],"term":"a"},
          {"kind":"expand","branch":2,"row":10,"rule":"nex","groups":[["(∀y)~Lay"]]},
          {"kind":"expand","branch":2,"row":11,"rule":"all","groups":[["~Laa"]],"term":"a"},
          {"kind":"expand","branch":2,"row":5,"rule":"all","groups":[["~(∃y)Lby"]],"term":"b"},
          {"kind":"expand","branch":2,"row":13,"rule":"nex","groups":[["(∀y)~Lby"]]},
          {"kind":"expand","branch":2,"row":14,"rule":"all","groups":[["~Lba"]],"term":"a"},
          {"kind":"expand","branch":2,"row":11,"rule":"all","groups":[["~Lab"]],"term":"b"},
          {"kind":"expand","branch":2,"row":14,"rule":"all","groups":[["~Lbb"]],"term":"b"},
          {"kind":"expand","branch":2,"row":5,"rule":"all","groups":[["~(∃y)Lcy"]],"term":"c"},
          {"kind":"expand","branch":2,"row":18,"rule":"nex","groups":[["(∀y)~Lcy"]]},
          {"kind":"expand","branch":2,"row":19,"rule":"all","groups":[["~Lcb"]],"term":"b"},
          {"kind":"expand","branch":2,"row":19,"rule":"all","groups":[["~Lcc"]],"term":"c"},
          {"kind":"expand","branch":2,"row":11,"rule":"all","groups":[["~Lac"]],"term":"c"},
          {"kind":"expand","branch":2,"row":14,"rule":"all","groups":[["~Lbc"]],"term":"c"},
          {"kind":"expand","branch":2,"row":19,"rule":"all","groups":[["~Lca"]],"term":"a"},
          {"kind":"open","branch":2},
          {"kind":"model","branch":2,"model":{"domain":["1"],"constants":{"a":"1","b":"1","c":"1"},"functions":{},"predicates":{"L":[]}}}
        ]
      }
    }
  },
  "tree-14-13": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∀x)(∃y)Lxy","(∀x)((∃y)Lxy → Lxx)","~(∀x)Lxx"],
        "actions": [
          {"kind":"expand","branch":1,"row":3,"rule":"nall","groups":[["(∃x)~Lxx"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["~Laa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∃y)Lay"]],"term":"a"},
          {"kind":"expand","branch":1,"row":6,"rule":"ex","groups":[["Lab"]],"term":"b"},
          {"kind":"expand","branch":1,"row":2,"rule":"all","groups":[["((∃y)Lay → Laa)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":8,"rule":"imp","groups":[["~(∃y)Lay"],["Laa"]]},
          {"kind":"close","branch":2,"row":9,"other":6},
          {"kind":"close","branch":3,"row":10,"other":5}
        ]
      }
    }
  },
  "tree-14-14": {
    "choice": "true",
    "docs": {
      "negative": {
        "initial": ["~((∀x)Fx ∨ (∃x)~Fx)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"nor","groups":[["~(∀x)Fx","~(∃x)~Fx"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"nall","groups":[["(∃x)~Fx"]]},
          {"kind":"close","branch":1,"row":4,"other":3}
        ]
      }
    }
  },
  "tree-14-15": {
    "choice": "false",
    "docs": {
      "positive": {
        "initial": ["((∀x)Fx & (∃x)~Fx)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"and","groups":[["(∀x)Fx","(∃x)~Fx"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["~Fa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":2,"rule":"all","groups":[["Fa"]],"term":"a"},
          {"kind":"close","branch":1,"row":5,"other":4}
        ]
      }
    }
  },
  "tree-14-16": {
    "choice": "contingent",
    "docs": {
      "positive": {
        "initial": ["((∀x)Fx ∨ (∀x)~Fx)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"or","groups":[["(∀x)Fx"],["(∀x)~Fx"]]},
          {"kind":"expand","branch":3,"row":3,"rule":"all","groups":[["~Fa"]],"term":"a"},
          {"kind":"open","branch":3},
          {"kind":"model","branch":3,"model":{"domain":["1"],"constants":{"a":"1"},"functions":{},"predicates":{"F":[]}}}
        ]
      },
      "negative": {
        "initial": ["~((∀x)Fx ∨ (∀x)~Fx)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"nor","groups":[["~(∀x)Fx","~(∀x)~Fx"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"nall","groups":[["(∃x)~Fx"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["~Fa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"nall","groups":[["(∃x)~~Fx"]]},
          {"kind":"expand","branch":1,"row":6,"rule":"ex","groups":[["~~Fb"]],"term":"b"},
          {"kind":"expand","branch":1,"row":7,"rule":"nn","groups":[["Fb"]]},
          {"kind":"open","branch":1},
          {"kind":"model","branch":1,"model":{"domain":["1","2"],"constants":{"a":"2","b":"1"},"functions":{},"predicates":{"F":[["1"]]}}}
        ]
      }
    }
  },
  "tree-14-17": {
    "choice": "inconsistent",
    "docs": {
      "main": {
        "initial": ["(∀x)~Fx","(∀x)Sx","(∃x)((~Fx → Sx) → Fx)"],
        "actions": [
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["((~Fa → Sa) → Fa)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":4,"rule":"imp","groups":[["~(~Fa → Sa)"],["Fa"]]},
          {"kind":"expand","branch":2,"row":5,"rule":"nimp","groups":[["~Fa","~Sa"]]},
          {"kind":"expand","branch":2,"row":2,"rule":"all","groups":[["Sa"]],"term":"a"},
          {"kind":"close","branch":2,"row":9,"other":8},
          {"kind":"expand","branch":3,"row":1,"rule":"all","groups":[["~Fa"]],"term":"a"},
          {"kind":"close","branch":3,"row":10,"other":6}
        ]
      }
    }
  },
  "tree-14-18": {
    "choice": "equivalent",
    "docs": {
      "main": {
        "initial": ["~(((∀x)Px & (∀x)Qx) ⇔ (∀x)(Px & Qx))"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"niff","groups":[["((∀x)Px & (∀x)Qx)","~(∀x)(Px & Qx)"],["~((∀x)Px & (∀x)Qx)","(∀x)(Px & Qx)"]]},
          {"kind":"expand","branch":2,"row":2,"rule":"and","groups":[["(∀x)Px","(∀x)Qx"]]},
          {"kind":"expand","branch":2,"row":3,"rule":"nall","groups":[["(∃x)~(Px & Qx)"]]},
          {"kind":"expand","branch":2,"row":8,"rule":"ex","groups":[["~(Pa & Qa)"]],"term":"a"},
          {"kind":"expand","branch":2,"row":9,"rule":"nand","groups":[["~Pa"],["~Qa"]]},
          {"kind":"expand","branch":3,"row":4,"rule":"nand","groups":[["~(∀x)Px"],["~(∀x)Qx"]]},
          {"kind":"expand","branch":4,"row":6,"rule":"all","groups":[["Pa"]],"term":"a"},
          {"kind":"close","branch":4,"row":14,"other":10},
          {"kind":"expand","branch":5,"row":7,"rule":"all","groups":[["Qa"]],"term":"a"},
          {"kind":"close","branch":5,"row":15,"other":11},
          {"kind":"expand","branch":6,"row":12,"rule":"nall","groups":[["(∃x)~Px"]]},
          {"kind":"expand","branch":6,"row":16,"rule":"ex","groups":[["~Pa"]],"term":"a"},
          {"kind":"expand","branch":6,"row":5,"rule":"all","groups":[["(Pa & Qa)"]],"term":"a"},
          {"kind":"expand","branch":6,"row":18,"rule":"and","groups":[["Pa","Qa"]]},
          {"kind":"close","branch":6,"row":19,"other":17},
          {"kind":"expand","branch":7,"row":13,"rule":"nall","groups":[["(∃x)~Qx"]]},
          {"kind":"expand","branch":7,"row":21,"rule":"ex","groups":[["~Qa"]],"term":"a"},
          {"kind":"expand","branch":7,"row":5,"rule":"all","groups":[["(Pa & Qa)"]],"term":"a"},
          {"kind":"expand","branch":7,"row":23,"rule":"and","groups":[["Pa","Qa"]]},
          {"kind":"close","branch":7,"row":25,"other":22}
        ]
      }
    }
  },
  "tree-14-19": {
    "choice": "yes",
    "docs": {
      "main": {
        "initial": ["(∀x)(∃y)Lxy"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∃y)Lay"]],"term":"a"},
          {"kind":"expand","branch":1,"row":2,"rule":"ex","groups":[["Lab"]],"term":"b"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∃y)Lby"]],"term":"b"}
        ]
      }
    }
  },
  "tree-14-20": {
    "choice": "yes",
    "docs": {
      "main": {
        "initial": ["(∀x)(∃y)Rxy","(∀x)~Rxx","(∀x)(∀y)(∀z)((Rxy & Ryz) → Rxz)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∃y)Ray"]],"term":"a"},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["Rab"]],"term":"b"},
          {"kind":"expand","branch":1,"row":2,"rule":"all","groups":[["~Raa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"all","groups":[["(∀y)(∀z)((Ray & Ryz) → Raz)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":7,"rule":"all","groups":[["(∀z)((Raa & Raz) → Raz)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":8,"rule":"all","groups":[["((Raa & Raa) → Raa)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":9,"rule":"imp","groups":[["~(Raa & Raa)"],["Raa"]]},
          {"kind":"expand","branch":2,"row":1,"rule":"all","groups":[["(∃y)Rby"]],"term":"b"}
        ]
      }
    },
    "orderDomain": "N", "orderRelation": "lt"
  },
  "tree-14-21": {
    "choice": "true",
    "docs": {
      "negative": {
        "initial": ["~(∀x)((∀y)Py → Px)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"nall","groups":[["(∃x)~((∀y)Py → Px)"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"ex","groups":[["~((∀y)Py → Pa)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"nimp","groups":[["(∀y)Py","~Pa"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"all","groups":[["Pa"]],"term":"a"},
          {"kind":"close","branch":1,"row":6,"other":5}
        ]
      }
    }
  },
  "tree-14-22": {
    "choice": "contingent",
    "docs": {
      "positive": {
        "initial": ["(∀x)((∃y)Py → Px)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["((∃y)Py → Pa)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":2,"rule":"imp","groups":[["~(∃y)Py"],["Pa"]]},
          {"kind":"expand","branch":2,"row":3,"rule":"nex","groups":[["(∀y)~Py"]]},
          {"kind":"expand","branch":2,"row":5,"rule":"all","groups":[["~Pa"]],"term":"a"},
          {"kind":"open","branch":2},
          {"kind":"model","branch":2,"model":{"domain":["1"],"constants":{"a":"1"},"functions":{},"predicates":{"P":[]}}}
        ]
      },
      "negative": {
        "initial": ["~(∀x)((∃y)Py → Px)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"nall","groups":[["(∃x)~((∃y)Py → Px)"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"ex","groups":[["~((∃y)Py → Pa)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"nimp","groups":[["(∃y)Py","~Pa"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["Pb"]],"term":"b"},
          {"kind":"open","branch":1},
          {"kind":"model","branch":1,"model":{"domain":["1","2"],"constants":{"a":"2","b":"1"},"functions":{},"predicates":{"P":[["1"]]}}}
        ]
      }
    }
  },
  "tree-14-23": {
    "choice": "true",
    "docs": {
      "negative": {
        "initial": ["~(∃y)((∀x)Rxy → (∀x)Ryx)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"nex","groups":[["(∀y)~((∀x)Rxy → (∀x)Ryx)"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"all","groups":[["~((∀x)Rxa → (∀x)Rax)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"nimp","groups":[["(∀x)Rxa","~(∀x)Rax"]]},
          {"kind":"expand","branch":1,"row":5,"rule":"nall","groups":[["(∃x)~Rax"]]},
          {"kind":"expand","branch":1,"row":6,"rule":"ex","groups":[["~Rab"]],"term":"b"},
          {"kind":"expand","branch":1,"row":4,"rule":"all","groups":[["Raa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":2,"rule":"all","groups":[["~((∀x)Rxb → (∀x)Rbx)"]],"term":"b"},
          {"kind":"expand","branch":1,"row":9,"rule":"nimp","groups":[["(∀x)Rxb","~(∀x)Rbx"]]},
          {"kind":"expand","branch":1,"row":10,"rule":"all","groups":[["Rab"]],"term":"a"},
          {"kind":"close","branch":1,"row":12,"other":7}
        ]
      }
    }
  },
  "tree-14-24": {
    "choice": "contingent",
    "docs": {
      "positive": {
        "initial": ["(∀x)((∀y)Rxy → (∃y)~Ryx)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["((∀y)Ray → (∃y)~Rya)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":2,"rule":"imp","groups":[["~(∀y)Ray"],["(∃y)~Rya"]]},
          {"kind":"expand","branch":2,"row":3,"rule":"nall","groups":[["(∃y)~Ray"]]},
          {"kind":"expand","branch":2,"row":5,"rule":"ex","groups":[["~Rab"]],"term":"b"},
          {"kind":"expand","branch":2,"row":1,"rule":"all","groups":[["((∀y)Rby → (∃y)~Ryb)"]],"term":"b"},
          {"kind":"model","branch":2,"model":{"domain":["1"],"constants":{"a":"1","b":"1"},"functions":{},"predicates":{"R":[]}}}
        ]
      },
      "negative": {
        "initial": ["~(∀x)((∀y)Rxy → (∃y)~Ryx)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"nall","groups":[["(∃x)~((∀y)Rxy → (∃y)~Ryx)"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"ex","groups":[["~((∀y)Ray → (∃y)~Rya)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"nimp","groups":[["(∀y)Ray","~(∃y)~Rya"]]},
          {"kind":"expand","branch":1,"row":5,"rule":"nex","groups":[["(∀y)~~Rya"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"all","groups":[["Raa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":6,"rule":"all","groups":[["~~Raa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":8,"rule":"nn","groups":[["Raa"]]},
          {"kind":"open","branch":1},
          {"kind":"model","branch":1,"model":{"domain":["1"],"constants":{"a":"1"},"functions":{},"predicates":{"R":[["1","1"]]}}}
        ]
      }
    }
  },
  "tree-14-25": {
    "choice": "inconsistent",
    "docs": {
      "main": {
        "initial": ["(∀x)(∀y)Lxy","~(∀x)(∀y)Lyx"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nall","groups":[["(∃x)~(∀y)Lyx"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["~(∀y)Lya"]],"term":"a"},
          {"kind":"expand","branch":1,"row":4,"rule":"nall","groups":[["(∃y)~Lya"]]},
          {"kind":"expand","branch":1,"row":5,"rule":"ex","groups":[["~Lba"]],"term":"b"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∀y)Lay"]],"term":"a"},
          {"kind":"expand","branch":1,"row":7,"rule":"all","groups":[["Laa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∀y)Lby"]],"term":"b"},
          {"kind":"expand","branch":1,"row":9,"rule":"all","groups":[["Lba"]],"term":"a"},
          {"kind":"close","branch":1,"row":10,"other":6}
        ]
      }
    }
  },
  "tree-14-26": {
    "choice": "consistent",
    "docs": {
      "main": {
        "initial": ["(∀x)(∃y)Lxy","(∃y)(∀x)~Lxy"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"ex","groups":[["(∀x)~Lxa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∃y)Lay"]],"term":"a"},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["Lab"]],"term":"b"},
          {"kind":"expand","branch":1,"row":3,"rule":"all","groups":[["~Laa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∃y)Lby"]],"term":"b"},
          {"kind":"model","branch":1,"model":{"domain":["1","2"],"constants":{"a":"2","b":"1"},"functions":{},"predicates":{"L":[["1","1"],["2","1"]]}}}
        ]
      }
    }
  },
  "tree-14-27": {
    "choice": "equivalent",
    "docs": {
      "main": {
        "initial": ["~((∀x)(∀y)(Px → Qy) ⇔ ((∃x)Px → (∀y)Qy))"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"niff","groups":[["(∀x)(∀y)(Px → Qy)","~((∃x)Px → (∀y)Qy)"],["~(∀x)(∀y)(Px → Qy)","((∃x)Px → (∀y)Qy)"]]},
          {"kind":"expand","branch":2,"row":3,"rule":"nimp","groups":[["(∃x)Px","~(∀y)Qy"]]},
          {"kind":"expand","branch":2,"row":6,"rule":"ex","groups":[["Pa"]],"term":"a"},
          {"kind":"expand","branch":2,"row":7,"rule":"nall","groups":[["(∃y)~Qy"]]},
          {"kind":"expand","branch":2,"row":9,"rule":"ex","groups":[["~Qb"]],"term":"b"},
          {"kind":"expand","branch":2,"row":2,"rule":"all","groups":[["(∀y)(Pa → Qy)"]],"term":"a"},
          {"kind":"expand","branch":2,"row":11,"rule":"all","groups":[["(Pa → Qa)"]],"term":"a"},
          {"kind":"expand","branch":2,"row":12,"rule":"imp","groups":[["~Pa"],["Qa"]]},
          {"kind":"expand","branch":3,"row":4,"rule":"nall","groups":[["(∃x)~(∀y)(Px → Qy)"]]},
          {"kind":"expand","branch":3,"row":15,"rule":"ex","groups":[["~(∀y)(Pa → Qy)"]],"term":"a"},
          {"kind":"expand","branch":3,"row":16,"rule":"nall","groups":[["(∃y)~(Pa → Qy)"]]},
          {"kind":"expand","branch":3,"row":17,"rule":"ex","groups":[["~(Pa → Qb)"]],"term":"b"},
          {"kind":"expand","branch":3,"row":18,"rule":"nimp","groups":[["Pa","~Qb"]]},
          {"kind":"expand","branch":3,"row":5,"rule":"imp","groups":[["~(∃x)Px"],["(∀y)Qy"]]},
          {"kind":"close","branch":4,"row":13,"other":8},
          {"kind":"expand","branch":5,"row":2,"rule":"all","groups":[["(∀y)(Pb → Qy)"]],"term":"b"},
          {"kind":"expand","branch":5,"row":23,"rule":"all","groups":[["(Pb → Qa)"]],"term":"a"},
          {"kind":"expand","branch":5,"row":24,"rule":"imp","groups":[["~Pb"],["Qa"]]},
          {"kind":"expand","branch":6,"row":21,"rule":"nex","groups":[["(∀x)~Px"]]},
          {"kind":"expand","branch":6,"row":27,"rule":"all","groups":[["~Pa"]],"term":"a"},
          {"kind":"close","branch":6,"row":28,"other":19},
          {"kind":"expand","branch":7,"row":22,"rule":"all","groups":[["Qb"]],"term":"b"},
          {"kind":"close","branch":7,"row":29,"other":20},
          {"kind":"expand","branch":8,"row":11,"rule":"all","groups":[["(Pa → Qb)"]],"term":"b"},
          {"kind":"expand","branch":8,"row":30,"rule":"imp","groups":[["~Pa"],["Qb"]]},
          {"kind":"expand","branch":9,"row":11,"rule":"all","groups":[["(Pa → Qb)"]],"term":"b"},
          {"kind":"expand","branch":9,"row":33,"rule":"imp","groups":[["~Pa"],["Qb"]]},
          {"kind":"close","branch":10,"row":31,"other":8},
          {"kind":"close","branch":11,"row":32,"other":10},
          {"kind":"close","branch":12,"row":34,"other":8},
          {"kind":"close","branch":13,"row":35,"other":10}
        ]
      }
    }
  },
  "tree-14-28": {
    "choice": "equivalent",
    "docs": {
      "main": {
        "initial": ["~((∃x)(∃y)(Px → Qy) ⇔ ((∀x)Px → (∃y)Qy))"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"niff","groups":[["(∃x)(∃y)(Px → Qy)","~((∀x)Px → (∃y)Qy)"],["~(∃x)(∃y)(Px → Qy)","((∀x)Px → (∃y)Qy)"]]},
          {"kind":"expand","branch":2,"row":2,"rule":"ex","groups":[["(∃y)(Pa → Qy)"]],"term":"a"},
          {"kind":"expand","branch":2,"row":6,"rule":"ex","groups":[["(Pa → Qb)"]],"term":"b"},
          {"kind":"expand","branch":2,"row":3,"rule":"nimp","groups":[["(∀x)Px","~(∃y)Qy"]]},
          {"kind":"expand","branch":2,"row":9,"rule":"nex","groups":[["(∀y)~Qy"]]},
          {"kind":"expand","branch":2,"row":7,"rule":"imp","groups":[["~Pa"],["Qb"]]},
          {"kind":"expand","branch":3,"row":4,"rule":"nex","groups":[["(∀x)~(∃y)(Px → Qy)"]]},
          {"kind":"expand","branch":3,"row":5,"rule":"imp","groups":[["~(∀x)Px"],["(∃y)Qy"]]},
          {"kind":"expand","branch":4,"row":8,"rule":"all","groups":[["Pa"]],"term":"a"},
          {"kind":"close","branch":4,"row":16,"other":11},
          {"kind":"expand","branch":5,"row":10,"rule":"all","groups":[["~Qb"]],"term":"b"},
          {"kind":"close","branch":5,"row":17,"other":12},
          {"kind":"expand","branch":6,"row":14,"rule":"nall","groups":[["(∃x)~Px"]]},
          {"kind":"expand","branch":6,"row":18,"rule":"ex","groups":[["~Pa"]],"term":"a"},
          {"kind":"expand","branch":6,"row":13,"rule":"all","groups":[["~(∃y)(Pa → Qy)"]],"term":"a"},
          {"kind":"expand","branch":6,"row":20,"rule":"nex","groups":[["(∀y)~(Pa → Qy)"]]},
          {"kind":"expand","branch":6,"row":21,"rule":"all","groups":[["~(Pa → Qa)"]],"term":"a"},
          {"kind":"expand","branch":6,"row":22,"rule":"nimp","groups":[["Pa","~Qa"]]},
          {"kind":"close","branch":6,"row":23,"other":19},
          {"kind":"expand","branch":7,"row":15,"rule":"ex","groups":[["Qa"]],"term":"a"},
          {"kind":"expand","branch":7,"row":13,"rule":"all","groups":[["~(∃y)(Pa → Qy)"]],"term":"a"},
          {"kind":"expand","branch":7,"row":26,"rule":"nex","groups":[["(∀y)~(Pa → Qy)"]]},
          {"kind":"expand","branch":7,"row":27,"rule":"all","groups":[["~(Pa → Qa)"]],"term":"a"},
          {"kind":"expand","branch":7,"row":28,"rule":"nimp","groups":[["Pa","~Qa"]]},
          {"kind":"close","branch":7,"row":30,"other":25}
        ]
      }
    }
  },
  "tree-15-1": {
    "choice": "true",
    "docs": {
      "negative": {
        "initial": ["~(∃x)x=a"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"nex","groups":[["(∀x)~x=a"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"all","groups":[["~a=a"]],"term":"a"},
          {"kind":"close","branch":1,"row":3}
        ]
      }
    }
  },
  "tree-15-2": {
    "choice": "true",
    "docs": {
      "negative": {
        "initial": ["~(∀x)(∀y)(~(Fx → Fy) → ~x=y)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"nall","groups":[["(∃x)~(∀y)(~(Fx → Fy) → ~x=y)"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"ex","groups":[["~(∀y)(~(Fa → Fy) → ~a=y)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"nall","groups":[["(∃y)~(~(Fa → Fy) → ~a=y)"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["~(~(Fa → Fb) → ~a=b)"]],"term":"b"},
          {"kind":"expand","branch":1,"row":5,"rule":"nimp","groups":[["~(Fa → Fb)","~~a=b"]]},
          {"kind":"expand","branch":1,"row":6,"rule":"nimp","groups":[["Fa","~Fb"]]},
          {"kind":"expand","branch":1,"row":7,"rule":"nn","groups":[["a=b"]]},
          {"kind":"expand","branch":1,"row":10,"rule":"eq","other":8,"groups":[["Fb"]]},
          {"kind":"close","branch":1,"row":11,"other":9}
        ]
      }
    }
  },
  "tree-15-3": {
    "choice": "true",
    "docs": {
      "negative": {
        "initial": ["~(∀x)(Px ⇔ (∃y)(x=y & Py))"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"nall","groups":[["(∃x)~(Px ⇔ (∃y)(x=y & Py))"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"ex","groups":[["~(Pa ⇔ (∃y)(a=y & Py))"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"niff","groups":[["Pa","~(∃y)(a=y & Py)"],["~Pa","(∃y)(a=y & Py)"]]},
          {"kind":"expand","branch":2,"row":5,"rule":"nex","groups":[["(∀y)~(a=y & Py)"]]},
          {"kind":"expand","branch":2,"row":8,"rule":"all","groups":[["~(a=a & Pa)"]],"term":"a"},
          {"kind":"expand","branch":2,"row":9,"rule":"nand","groups":[["~a=a"],["~Pa"]]},
          {"kind":"expand","branch":3,"row":7,"rule":"ex","groups":[["(a=b & Pb)"]],"term":"b"},
          {"kind":"expand","branch":3,"row":12,"rule":"and","groups":[["a=b","Pb"]]},
          {"kind":"expand","branch":3,"row":13,"rule":"eq","other":6,"groups":[["~Pb"]]},
          {"kind":"close","branch":3,"row":15,"other":14},
          {"kind":"close","branch":4,"row":10},
          {"kind":"close","branch":5,"row":11,"other":4}
        ]
      }
    }
  },
  "tree-15-4": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∀x)(x=a → Fx)","~Fa"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(a=a → Fa)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"imp","groups":[["~a=a"],["Fa"]]},
          {"kind":"close","branch":2,"row":4},
          {"kind":"close","branch":3,"row":5,"other":2}
        ]
      }
    }
  },
  "tree-15-5": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["Fa","~(∀x)(x=a → Fx)"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nall","groups":[["(∃x)~(x=a → Fx)"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["~(b=a → Fb)"]],"term":"b"},
          {"kind":"expand","branch":1,"row":4,"rule":"nimp","groups":[["b=a","~Fb"]]},
          {"kind":"expand","branch":1,"row":5,"rule":"eq","other":6,"groups":[["~Fa"]]},
          {"kind":"close","branch":1,"row":7,"other":1}
        ]
      }
    }
  },
  "tree-15-6": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∃x)(Fx & x=a)","~Fa"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"ex","groups":[["(Fb & b=a)"]],"term":"b"},
          {"kind":"expand","branch":1,"row":3,"rule":"and","groups":[["Fb","b=a"]]},
          {"kind":"expand","branch":1,"row":5,"rule":"eq","other":4,"groups":[["Fa"]]},
          {"kind":"close","branch":1,"row":6,"other":2}
        ]
      }
    }
  },
  "tree-15-7": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∀x)(x=a → Fx)","(∀x)(Fx → Fb)","~Fb"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(a=a → Fa)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":4,"rule":"imp","groups":[["~a=a"],["Fa"]]},
          {"kind":"close","branch":2,"row":5},
          {"kind":"expand","branch":3,"row":2,"rule":"all","groups":[["(Fa → Fb)"]],"term":"a"},
          {"kind":"expand","branch":3,"row":7,"rule":"imp","groups":[["~Fa"],["Fb"]]},
          {"kind":"close","branch":4,"row":8,"other":6},
          {"kind":"close","branch":5,"row":9,"other":3}
        ]
      }
    }
  },
  "tree-15-8": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["Pa","(∃y)(y=a & y=b)","~Pb"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"ex","groups":[["(c=a & c=b)"]],"term":"c"},
          {"kind":"expand","branch":1,"row":4,"rule":"and","groups":[["c=a","c=b"]]},
          {"kind":"expand","branch":1,"row":5,"rule":"eq","other":6,"groups":[["a=b"]]},
          {"kind":"expand","branch":1,"row":7,"rule":"eq","other":1,"groups":[["Pb"]]},
          {"kind":"close","branch":1,"row":8,"other":3}
        ]
      }
    }
  },
  "tree-15-9": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["a=b","~(Fa ⇔ Fb)"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"niff","groups":[["Fa","~Fb"],["~Fa","Fb"]]},
          {"kind":"expand","branch":2,"row":1,"rule":"eq","other":3,"groups":[["Fb"]]},
          {"kind":"close","branch":2,"row":7,"other":4},
          {"kind":"expand","branch":3,"row":1,"rule":"eq","other":5,"groups":[["~Fb"]]},
          {"kind":"close","branch":3,"row":8,"other":6}
        ]
      }
    }
  },
  "tree-15-10": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["a=b","~(∀x)(a=x ⇔ b=x)"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nall","groups":[["(∃x)~(a=x ⇔ b=x)"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["~(a=c ⇔ b=c)"]],"term":"c"},
          {"kind":"expand","branch":1,"row":4,"rule":"niff","groups":[["a=c","~b=c"],["~a=c","b=c"]]},
          {"kind":"expand","branch":2,"row":1,"rule":"eq","other":5,"groups":[["b=c"]]},
          {"kind":"close","branch":2,"row":9,"other":6},
          {"kind":"expand","branch":3,"row":1,"rule":"eq","other":7,"groups":[["~b=c"]]},
          {"kind":"close","branch":3,"row":10,"other":8}
        ]
      }
    }
  },
  "tree-15-11": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∀x)(a=x ⇔ b=x)","~a=b"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(a=a ⇔ b=a)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"iff","groups":[["a=a","b=a"],["~a=a","~b=a"]]},
          {"kind":"expand","branch":2,"row":5,"rule":"eq","other":2,"groups":[["~a=a"]]},
          {"kind":"close","branch":2,"row":8},
          {"kind":"close","branch":3,"row":6}
        ]
      }
    }
  },
  "tree-15-12": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∃x)(∀y)(Py ⇔ y=x)","Pa","Pb","~a=b"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"ex","groups":[["(∀y)(Py ⇔ y=c)"]],"term":"c"},
          {"kind":"expand","branch":1,"row":5,"rule":"all","groups":[["(Pa ⇔ a=c)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":6,"rule":"iff","groups":[["Pa","a=c"],["~Pa","~a=c"]]},
          {"kind":"expand","branch":2,"row":5,"rule":"all","groups":[["(Pb ⇔ b=c)"]],"term":"b"},
          {"kind":"expand","branch":2,"row":11,"rule":"iff","groups":[["Pb","b=c"],["~Pb","~b=c"]]},
          {"kind":"close","branch":3,"row":9,"other":2},
          {"kind":"expand","branch":4,"row":13,"rule":"eq","other":4,"groups":[["~a=c"]]},
          {"kind":"close","branch":4,"row":16,"other":8},
          {"kind":"close","branch":5,"row":14,"other":3}
        ]
      }
    }
  },
  "tree-15-13": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∃x)Px","(∀x)(x=a ∨ x=b)","~(Pa ∨ Pb)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"ex","groups":[["Pc"]],"term":"c"},
          {"kind":"expand","branch":1,"row":3,"rule":"nor","groups":[["~Pa","~Pb"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"all","groups":[["(a=a ∨ a=b)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":7,"rule":"or","groups":[["a=a"],["a=b"]]},
          {"kind":"expand","branch":2,"row":2,"rule":"all","groups":[["(b=a ∨ b=b)"]],"term":"b"},
          {"kind":"expand","branch":2,"row":10,"rule":"or","groups":[["b=a"],["b=b"]]},
          {"kind":"expand","branch":3,"row":2,"rule":"all","groups":[["(b=a ∨ b=b)"]],"term":"b"},
          {"kind":"expand","branch":3,"row":13,"rule":"or","groups":[["b=a"],["b=b"]]},
          {"kind":"expand","branch":4,"row":2,"rule":"all","groups":[["(c=a ∨ c=b)"]],"term":"c"},
          {"kind":"expand","branch":4,"row":16,"rule":"or","groups":[["c=a"],["c=b"]]},
          {"kind":"expand","branch":5,"row":2,"rule":"all","groups":[["(c=a ∨ c=b)"]],"term":"c"},
          {"kind":"expand","branch":5,"row":19,"rule":"or","groups":[["c=a"],["c=b"]]},
          {"kind":"expand","branch":6,"row":9,"rule":"eq","other":14,"groups":[["a=a"]]},
          {"kind":"expand","branch":6,"row":2,"rule":"all","groups":[["(c=a ∨ c=b)"]],"term":"c"},
          {"kind":"expand","branch":6,"row":23,"rule":"or","groups":[["c=a"],["c=b"]]},
          {"kind":"expand","branch":7,"row":9,"rule":"eq","other":15,"groups":[["a=a"]]},
          {"kind":"expand","branch":7,"row":9,"rule":"eq","other":15,"groups":[["b=a"]]},
          {"kind":"expand","branch":7,"row":2,"rule":"all","groups":[["(c=a ∨ c=b)"]],"term":"c"},
          {"kind":"expand","branch":7,"row":28,"rule":"or","groups":[["c=a"],["c=b"]]},
          {"kind":"expand","branch":8,"row":17,"rule":"eq","other":4,"groups":[["Pa"]]},
          {"kind":"close","branch":8,"row":31,"other":5},
          {"kind":"expand","branch":9,"row":18,"rule":"eq","other":4,"groups":[["Pb"]]},
          {"kind":"close","branch":9,"row":32,"other":6},
          {"kind":"expand","branch":10,"row":20,"rule":"eq","other":4,"groups":[["Pa"]]},
          {"kind":"close","branch":10,"row":33,"other":5},
          {"kind":"expand","branch":11,"row":21,"rule":"eq","other":4,"groups":[["Pb"]]},
          {"kind":"close","branch":11,"row":34,"other":6},
          {"kind":"expand","branch":12,"row":24,"rule":"eq","other":4,"groups":[["Pa"]]},
          {"kind":"close","branch":12,"row":35,"other":5},
          {"kind":"expand","branch":13,"row":25,"rule":"eq","other":4,"groups":[["Pb"]]},
          {"kind":"close","branch":13,"row":36,"other":6},
          {"kind":"expand","branch":14,"row":29,"rule":"eq","other":4,"groups":[["Pa"]]},
          {"kind":"close","branch":14,"row":37,"other":5},
          {"kind":"expand","branch":15,"row":30,"rule":"eq","other":4,"groups":[["Pb"]]},
          {"kind":"close","branch":15,"row":38,"other":6}
        ]
      }
    }
  },
  "tree-16-1": {
    "choice": "true",
    "docs": {
      "negative": {
        "initial": ["~(∃x)x=g(a)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"nex","groups":[["(∀x)~x=g(a)"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"all","groups":[["~g(a)=g(a)"]],"term":"g(a)"},
          {"kind":"close","branch":1,"row":3}
        ]
      }
    }
  },
  "tree-16-2": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∀x)Gf(x)","~Ga"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["Gf(a)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["Gf(f(a))"]],"term":"f(a)"},
          {"kind":"model","branch":1,"model":{"domain":["1","2"],"constants":{"a":"1"},"functions":{"f":{"1":"2","2":"2"}},"predicates":{"G":[["2"]]}}}
        ]
      }
    }
  },
  "tree-16-3": {
    "choice": "true",
    "docs": {
      "negative": {
        "initial": ["~(∀x)(∀y)(∀z)((f(z)=x & f(z)=y) → x=y)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"nall","groups":[["(∃x)~(∀y)(∀z)((f(z)=x & f(z)=y) → x=y)"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"ex","groups":[["~(∀y)(∀z)((f(z)=a & f(z)=y) → a=y)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"nall","groups":[["(∃y)~(∀z)((f(z)=a & f(z)=y) → a=y)"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["~(∀z)((f(z)=a & f(z)=b) → a=b)"]],"term":"b"},
          {"kind":"expand","branch":1,"row":5,"rule":"nall","groups":[["(∃z)~((f(z)=a & f(z)=b) → a=b)"]]},
          {"kind":"expand","branch":1,"row":6,"rule":"ex","groups":[["~((f(c)=a & f(c)=b) → a=b)"]],"term":"c"},
          {"kind":"expand","branch":1,"row":7,"rule":"nimp","groups":[["(f(c)=a & f(c)=b)","~a=b"]]},
          {"kind":"expand","branch":1,"row":8,"rule":"and","groups":[["f(c)=a","f(c)=b"]]},
          {"kind":"expand","branch":1,"row":10,"rule":"eq","other":11,"groups":[["a=b"]]},
          {"kind":"close","branch":1,"row":12,"other":9}
        ]
      }
    }
  },
  "tree-16-4": {
    "choice": "true",
    "docs": {
      "negative": {
        "initial": ["~(∀x)(∀y)(x=y → f(x)=f(y))"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"nall","groups":[["(∃x)~(∀y)(x=y → f(x)=f(y))"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"ex","groups":[["~(∀y)(a=y → f(a)=f(y))"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"nall","groups":[["(∃y)~(a=y → f(a)=f(y))"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["~(a=b → f(a)=f(b))"]],"term":"b"},
          {"kind":"expand","branch":1,"row":5,"rule":"nimp","groups":[["a=b","~f(a)=f(b)"]]},
          {"kind":"expand","branch":1,"row":6,"rule":"eq","other":7,"groups":[["~f(b)=f(b)"]]},
          {"kind":"close","branch":1,"row":8}
        ]
      }
    }
  },
  "tree-16-5": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∀x)Fx","~(∀x)Fg(x)"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nall","groups":[["(∃x)~Fg(x)"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["~Fg(a)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["Fg(a)"]],"term":"g(a)"},
          {"kind":"close","branch":1,"row":5,"other":4}
        ]
      }
    }
  },
  "tree-16-6": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∀x)~f(x)=x","~(∃x)(∃y)~x=y"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nex","groups":[["(∀x)~(∃y)~x=y"]]},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["~f(a)=a"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"all","groups":[["~(∃y)~f(a)=y"]],"term":"f(a)"},
          {"kind":"expand","branch":1,"row":5,"rule":"nex","groups":[["(∀y)~~f(a)=y"]]},
          {"kind":"expand","branch":1,"row":6,"rule":"all","groups":[["~~f(a)=a"]],"term":"a"},
          {"kind":"close","branch":1,"row":7,"other":4}
        ]
      }
    }
  },
  "tree-16-7": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∃x)(∀y)f(y)=x","~(∀x)(∀y)f(x)=f(y)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"ex","groups":[["(∀y)f(y)=a"]],"term":"a"},
          {"kind":"expand","branch":1,"row":2,"rule":"nall","groups":[["(∃x)~(∀y)f(x)=f(y)"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["~(∀y)f(b)=f(y)"]],"term":"b"},
          {"kind":"expand","branch":1,"row":5,"rule":"nall","groups":[["(∃y)~f(b)=f(y)"]]},
          {"kind":"expand","branch":1,"row":6,"rule":"ex","groups":[["~f(b)=f(c)"]],"term":"c"},
          {"kind":"expand","branch":1,"row":3,"rule":"all","groups":[["f(a)=a"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"all","groups":[["f(f(b))=a"]],"term":"f(b)"},
          {"kind":"expand","branch":1,"row":3,"rule":"all","groups":[["f(b)=a"]],"term":"b"},
          {"kind":"expand","branch":1,"row":10,"rule":"eq","other":7,"groups":[["~a=f(c)"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"all","groups":[["f(f(c))=a"]],"term":"f(c)"},
          {"kind":"expand","branch":1,"row":3,"rule":"all","groups":[["f(c)=a"]],"term":"c"},
          {"kind":"expand","branch":1,"row":13,"rule":"eq","other":7,"groups":[["~f(b)=a"]]},
          {"kind":"close","branch":1,"row":14,"other":10}
        ]
      }
    }
  },
  "tree-16-8": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∀x)(∃y)Lxy","~(∀x)Lxf(x)"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nall","groups":[["(∃x)~Lxf(x)"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["~Laf(a)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∃y)Lay"]],"term":"a"},
          {"kind":"expand","branch":1,"row":5,"rule":"ex","groups":[["Lab"]],"term":"b"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∃y)Lf(a)y"]],"term":"f(a)"},
          {"kind":"expand","branch":1,"row":7,"rule":"ex","groups":[["Lf(a)c"]],"term":"c"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∃y)Lby"]],"term":"b"},
          {"kind":"model","branch":1,"model":{"domain":["1","2"],"constants":{"a":"2","b":"1","c":"1"},"functions":{"f":{"1":"1","2":"2"}},"predicates":{"L":[["1","1"],["2","1"]]}}}
        ]
      }
    }
  },
  "tree-16-9": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∀x)f(x)=f(a)","~(∀x)x=a"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nall","groups":[["(∃x)~x=a"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["~b=a"]],"term":"b"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["f(f(a))=f(a)"]],"term":"f(a)"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["f(a)=f(a)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["f(b)=f(a)"]],"term":"b"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["f(f(f(a)))=f(a)"]],"term":"f(f(a))"},
          {"kind":"model","branch":1,"model":{"domain":["1","2"],"constants":{"a":"1","b":"2"},"functions":{"f":{"1":"1","2":"1"}},"predicates":{}}}
        ]
      }
    }
  },
  "tree-10-1": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∀x)Lxe","~(∃x)Bx"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nex","groups":[["(∀x)~Bx"]]},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["Lee"]],"term":"e"},
          {"kind":"expand","branch":1,"row":3,"rule":"all","groups":[["~Be"]],"term":"e"},
          {"kind":"open","branch":1},
          {"kind":"model","branch":1,"model":{"domain":["1"],"constants":{"e":"1"},"functions":{},"predicates":{"L":[["1","1"]],"B":[]}}}
        ]
      }
    }
  },
  "tree-10-2": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["Lae","~(∀x)Lxe"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nall","groups":[["(∃x)~Lxe"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["~Lbe"]],"term":"b"},
          {"kind":"open","branch":1},
          {"kind":"model","branch":1,"model":{"domain":["1","2"],"constants":{"a":"1","e":"1","b":"2"},"functions":{},"predicates":{"L":[["1","1"]]}}}
        ]
      }
    }
  },
  "tree-10-3": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∃x)Lxe","~Lae"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"ex","groups":[["Lbe"]],"term":"b"},
          {"kind":"open","branch":1},
          {"kind":"model","branch":1,"model":{"domain":["1","2"],"constants":{"e":"1","a":"1","b":"2"},"functions":{},"predicates":{"L":[["2","1"]]}}}
        ]
      }
    }
  },
  "tree-10-4": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∀x)(Bx & Lxe)","~(∀x)Bx"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nall","groups":[["(∃x)~Bx"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["~Ba"]],"term":"a"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(Be & Lee)"]],"term":"e"},
          {"kind":"expand","branch":1,"row":5,"rule":"and","groups":[["Be","Lee"]]},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(Ba & Lae)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":8,"rule":"and","groups":[["Ba","Lae"]]},
          {"kind":"close","branch":1,"row":9,"other":4}
        ]
      }
    }
  },
  "tree-10-5": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∀x)(Bx → Lxe)","~(∃x)Bx"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nex","groups":[["(∀x)~Bx"]]},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(Be → Lee)"]],"term":"e"},
          {"kind":"expand","branch":1,"row":4,"rule":"imp","groups":[["~Be"],["Lee"]]},
          {"kind":"expand","branch":2,"row":3,"rule":"all","groups":[["~Be"]],"term":"e"},
          {"kind":"open","branch":2},
          {"kind":"model","branch":2,"model":{"domain":["1"],"constants":{"e":"1"},"functions":{},"predicates":{"B":[],"L":[]}}}
        ]
      }
    }
  },
  "tree-10-6": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["((∃x)Bx & (∃x)Lxa)","~(∃x)(Bx & Lxa)"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"and","groups":[["(∃x)Bx","(∃x)Lxa"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"ex","groups":[["Bb"]],"term":"b"},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["Lca"]],"term":"c"},
          {"kind":"expand","branch":1,"row":2,"rule":"nex","groups":[["(∀x)~(Bx & Lxa)"]]},
          {"kind":"expand","branch":1,"row":7,"rule":"all","groups":[["~(Ba & Laa)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":8,"rule":"nand","groups":[["~Ba"],["~Laa"]]},
          {"kind":"expand","branch":3,"row":7,"rule":"all","groups":[["~(Bb & Lba)"]],"term":"b"},
          {"kind":"expand","branch":3,"row":11,"rule":"nand","groups":[["~Bb"],["~Lba"]]},
          {"kind":"expand","branch":5,"row":7,"rule":"all","groups":[["~(Bc & Lca)"]],"term":"c"},
          {"kind":"expand","branch":5,"row":14,"rule":"nand","groups":[["~Bc"],["~Lca"]]},
          {"kind":"open","branch":6},
          {"kind":"model","branch":6,"model":{"domain":["1","2"],"constants":{"a":"1","b":"1","c":"2"},"functions":{},"predicates":{"B":[["1"]],"L":[["2","1"]]}}}
        ]
      }
    }
  },
  "tree-10-7": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["((∀x)(Bx → Lxe) & (∀x)(~Bx → Lxa))","~(∀x)((Bx → Lxe) & (~Bx → Lxa))"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"and","groups":[["(∀x)(Bx → Lxe)","(∀x)(~Bx → Lxa)"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"nall","groups":[["(∃x)~((Bx → Lxe) & (~Bx → Lxa))"]]},
          {"kind":"expand","branch":1,"row":5,"rule":"ex","groups":[["~((Bb → Lbe) & (~Bb → Lba))"]],"term":"b"},
          {"kind":"expand","branch":1,"row":6,"rule":"nand","groups":[["~(Bb → Lbe)"],["~(~Bb → Lba)"]]},
          {"kind":"expand","branch":2,"row":3,"rule":"all","groups":[["(Bb → Lbe)"]],"term":"b"},
          {"kind":"close","branch":2,"row":9,"other":7},
          {"kind":"expand","branch":3,"row":4,"rule":"all","groups":[["(~Bb → Lba)"]],"term":"b"},
          {"kind":"close","branch":3,"row":10,"other":8}
        ]
      }
    }
  },
  "tree-10-8": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∀x)(∃y)Lxy","~(∃y)(∀x)Lxy"],
        "actions": [
          {"kind":"expand","branch":1,"row":2,"rule":"nex","groups":[["(∀y)~(∀x)Lxy"]]},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∃y)Lay"]],"term":"a"},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["Lab"]],"term":"b"},
          {"kind":"expand","branch":1,"row":3,"rule":"all","groups":[["~(∀x)Lxa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":6,"rule":"nall","groups":[["(∃x)~Lxa"]]},
          {"kind":"expand","branch":1,"row":7,"rule":"ex","groups":[["~Lca"]],"term":"c"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∃y)Lby"]],"term":"b"},
          {"kind":"model","branch":1,"model":{"domain":["1","2"],"constants":{"a":"1","b":"2","c":"1"},"functions":{},"predicates":{"L":[["1","2"],["2","1"]]}}}
        ]
      }
    }
  },
  "tree-10-9": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["(∀x)(∀y)(∀z)((Lxy & Lyz) → Lxz)","(∀x)(∀y)(Lxy → Lyx)","~(∀x)Lxx"],
        "actions": [
          {"kind":"expand","branch":1,"row":3,"rule":"nall","groups":[["(∃x)~Lxx"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["~Laa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":1,"rule":"all","groups":[["(∀y)(∀z)((Lay & Lyz) → Laz)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":2,"rule":"all","groups":[["(∀y)(Lay → Lya)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":6,"rule":"all","groups":[["(∀z)((Laa & Laz) → Laz)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":7,"rule":"all","groups":[["(Laa → Laa)"]],"term":"a"},
          {"kind":"expand","branch":1,"row":9,"rule":"imp","groups":[["~Laa"],["Laa"]]},
          {"kind":"expand","branch":2,"row":8,"rule":"all","groups":[["((Laa & Laa) → Laa)"]],"term":"a"},
          {"kind":"expand","branch":2,"row":12,"rule":"imp","groups":[["~(Laa & Laa)"],["Laa"]]},
          {"kind":"expand","branch":4,"row":13,"rule":"nand","groups":[["~Laa"],["~Laa"]]},
          {"kind":"open","branch":6},
          {"kind":"model","branch":6,"model":{"domain":["1"],"constants":{"a":"1"},"functions":{},"predicates":{"L":[]}}}
        ]
      }
    }
  },
  "tree-15-14": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∀x)(Sx → (∃y)((Py & Ryx) & (∀z)((Pz & Rzx) → z=y)))","Sa","Pb","Pc","Rba","Rca","~b=c"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"all","term":"a","groups":[["(Sa → (∃y)((Py & Rya) & (∀z)((Pz & Rza) → z=y)))"]]},
          {"kind":"expand","branch":1,"row":8,"rule":"imp","groups":[["~Sa"],["(∃y)((Py & Rya) & (∀z)((Pz & Rza) → z=y))"]]},
          {"kind":"close","branch":2,"row":9,"other":2},
          {"kind":"expand","branch":3,"row":10,"rule":"ex","term":"d","groups":[["((Pd & Rda) & (∀z)((Pz & Rza) → z=d))"]]},
          {"kind":"expand","branch":3,"row":11,"rule":"and","groups":[["(Pd & Rda)","(∀z)((Pz & Rza) → z=d)"]]},
          {"kind":"expand","branch":3,"row":13,"rule":"all","term":"b","groups":[["((Pb & Rba) → b=d)"]]},
          {"kind":"expand","branch":3,"row":14,"rule":"imp","groups":[["~(Pb & Rba)"],["b=d"]]},
          {"kind":"expand","branch":4,"row":15,"rule":"nand","groups":[["~Pb"],["~Rba"]]},
          {"kind":"close","branch":6,"row":17,"other":3},
          {"kind":"close","branch":7,"row":18,"other":5},
          {"kind":"expand","branch":5,"row":13,"rule":"all","term":"c","groups":[["((Pc & Rca) → c=d)"]]},
          {"kind":"expand","branch":5,"row":19,"rule":"imp","groups":[["~(Pc & Rca)"],["c=d"]]},
          {"kind":"expand","branch":8,"row":20,"rule":"nand","groups":[["~Pc"],["~Rca"]]},
          {"kind":"close","branch":10,"row":22,"other":4},
          {"kind":"close","branch":11,"row":23,"other":6},
          {"kind":"expand","branch":9,"rule":"eq","row":21,"other":16,"groups":[["b=c"]]},
          {"kind":"close","branch":9,"row":24,"other":7}
        ]
      }
    }
  },
  "tree-11-1": {
    "choice": "valid",
    "docs": {
      "main": {
        "initial": ["(∃x)(∀y)Ixya","~(∀y)(∃x)Ixya"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"ex","groups":[["(∀y)Ibya"]],"term":"b"},
          {"kind":"expand","branch":1,"row":2,"rule":"nall","groups":[["(∃y)~(∃x)Ixya"]]},
          {"kind":"expand","branch":1,"row":4,"rule":"ex","groups":[["~(∃x)Ixca"]],"term":"c"},
          {"kind":"expand","branch":1,"row":5,"rule":"nex","groups":[["(∀x)~Ixca"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"all","groups":[["Ibaa"]],"term":"a"},
          {"kind":"expand","branch":1,"row":6,"rule":"all","groups":[["~Iaca"]],"term":"a"},
          {"kind":"expand","branch":1,"row":3,"rule":"all","groups":[["Ibba"]],"term":"b"},
          {"kind":"expand","branch":1,"row":6,"rule":"all","groups":[["~Ibca"]],"term":"b"},
          {"kind":"expand","branch":1,"row":3,"rule":"all","groups":[["Ibca"]],"term":"c"},
          {"kind":"close","branch":1,"row":11,"other":10}
        ]
      }
    }
  },
  "rc-treeclass": {
    "choice": "contingent",
    "docs": {
      "positive": {
        "initial": ["((~Q → (P ∨ R)) ∨ (R & (P ∨ Q)))"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"or","groups":[["(~Q → (P ∨ R))"],["(R & (P ∨ Q))"]]},
          {"kind":"expand","branch":2,"row":2,"rule":"imp","groups":[["~~Q"],["(P ∨ R)"]]},
          {"kind":"expand","branch":5,"row":5,"rule":"or","groups":[["P"],["R"]]},
          {"kind":"open","branch":7},
          {"kind":"model","branch":7,"model":{"domain":["1"],"constants":{},"functions":{},"predicates":{"Q":[],"P":[],"R":[[]]}}}
        ]
      },
      "negative": {
        "initial": ["~((~Q → (P ∨ R)) ∨ (R & (P ∨ Q)))"],
        "actions": [
          {"kind":"expand","branch":1,"row":1,"rule":"nor","groups":[["~(~Q → (P ∨ R))","~(R & (P ∨ Q))"]]},
          {"kind":"expand","branch":1,"row":2,"rule":"nimp","groups":[["~Q","~(P ∨ R)"]]},
          {"kind":"expand","branch":1,"row":5,"rule":"nor","groups":[["~P","~R"]]},
          {"kind":"expand","branch":1,"row":3,"rule":"nand","groups":[["~R"],["~(P ∨ Q)"]]},
          {"kind":"open","branch":2},
          {"kind":"model","branch":2,"model":{"domain":["1"],"constants":{},"functions":{},"predicates":{"Q":[],"P":[],"R":[]}}}
        ]
      }
    }
  },
  "rc-variant-tree": {
    "choice": "invalid",
    "docs": {
      "main": {
        "initial": ["Fa","Fb","~~a=b"],
        "actions": [
          {"kind":"expand","branch":1,"row":3,"rule":"nn","groups":[["a=b"]]},
          {"kind":"open","branch":1},
          {"kind":"model","branch":1,"model":{"domain":["1"],"constants":{"a":"1","b":"1"},"functions":{},"predicates":{"F":[["1"]]}}}
        ]
      }
    }
  }
};
