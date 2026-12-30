/**
 * Cấu hình và bộ dựng khung xương cho quái (HiveConfig, d22Palette, HiveKit).
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
const HiveConfig = {
  "bo": {
    "parents": {
      "head": "cerv4",
      "jawbone": "head",
      "fangR": "head",
      "fangL": "head",
      "crest0": "body",
      "crest1": "body",
      "crest2": "body",
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "k4": "h4",
      "t4": "k4",
      "cl4": "t4",
      "k5": "h5",
      "t5": "k5",
      "cl5": "t5",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "labrum": "head",
      "jowlR": "head",
      "palpAR": "head",
      "palpBR": "palpAR",
      "jowlL": "head",
      "palpAL": "head",
      "palpBL": "palpAL",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.43136820000000003, 0.0, -0.514], 0.0],
      ["h1", "k1", "t1", [-0.5661, 0.0, 0.0], 0.518],
      ["h2", "k2", "t2", [-0.43136820000000003, 0.0, 0.514], 0.036],
      ["h3", "k3", "t3", [0.43136820000000003, 0.0, -0.514], 0.5],
      ["h4", "k4", "t4", [0.5661, 0.0, 0.0], 0.018],
      ["h5", "k5", "t5", [0.43136820000000003, 0.0, 0.514], 0.536],
    ],
    "feet": [],
    "size": 6.400025358428579,
    "main": "body",
    "color": 16718511,
    "scale": 0.72,
    "width": 0.5789764200564405,
    "depth": 0.6249196597394848,
  },
  "khuyen": {
    "parents": {
      "head": "cerv4",
      "jawbone": "head",
      "FRB": "FR",
      "FRP": "FRB",
      "BRB": "BR",
      "BRP": "BRB",
      "FLB": "FL",
      "FLP": "FLB",
      "BLB": "BL",
      "BLP": "BLB",
      "tail0": "body",
      "tail1": "tail0",
      "tail2": "tail1",
      "tail3": "tail2",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "jowlR": "head",
      "barbR": "head",
      "jowlL": "head",
      "barbL": "head",
      "larynx": "head",
    },
    "legs": [],
    "feet": [
      ["FR", "FRB", [-0.23, 0.05, 0.35]],
      ["BR", "BRB", [-0.17, 0.05, -0.36]],
      ["FL", "FLB", [0.23, 0.05, 0.35]],
      ["BL", "BLB", [0.17, 0.05, -0.36]],
    ],
    "size": 11.383446181628946,
    "main": "body",
    "color": 9979108,
    "scale": 0.72,
    "width": 0.40281169177824105,
    "depth": 0.6167228010554024,
  },
  "coc": {
    "parents": {
      "head": "cerv4",
      "throat": "head",
      "FRB": "FR",
      "FRP": "FRB",
      "BRB": "BR",
      "BRP": "BRB",
      "FLB": "FL",
      "FLP": "FLB",
      "BLB": "BL",
      "BLP": "BLB",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "labrum": "head",
      "jawbone": "head",
      "jowlR": "head",
      "lidR": "head",
      "jowlL": "head",
      "lidL": "head",
    },
    "legs": [],
    "feet": [
      ["FR", "FRB", [-0.31, 0.05, 0.3]],
      ["BR", "BRB", [-0.34, 0.05, -0.26]],
      ["FL", "FLB", [0.31, 0.05, 0.3]],
      ["BL", "BLB", [0.34, 0.05, -0.26]],
    ],
    "size": 9.810120154982096,
    "main": "body",
    "color": 15215153,
    "scale": 0.8392955400553395,
    "width": 0.45898118031611884,
    "depth": 0.5232808472466921,
  },
  "doi": {
    "parents": {
      "head": "cerv4",
      "wingR": "body",
      "wingRB": "wingR",
      "wingRC": "wingRB",
      "wingL": "body",
      "wingLB": "wingL",
      "wingLC": "wingLB",
      "tail0": "body",
      "tail1": "tail0",
      "tail2": "tail1",
      "tail3": "tail2",
      "tail4": "tail3",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "jawbone": "head",
      "jowlR": "head",
      "pinnaR": "head",
      "jowlL": "head",
      "pinnaL": "head",
    },
    "legs": [],
    "feet": [],
    "size": 11.244579000130855,
    "main": "body",
    "color": 13323230,
    "scale": 0.72,
    "width": 0.6896521148862605,
    "depth": 0.35950088279916254,
  },
  "cu": {
    "parents": {
      "head": "cerv4",
      "jawbone": "head",
      "armRB": "armR",
      "armRP": "armRB",
      "legRB": "legR",
      "legRP": "legRB",
      "armLB": "armL",
      "armLP": "armLB",
      "legLB": "legL",
      "legLP": "legLB",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "jowlR": "head",
      "barbR": "head",
      "jowlL": "head",
      "barbL": "head",
      "larynx": "head",
    },
    "legs": [],
    "feet": [
      ["armR", "armRB", [-0.41, 0.08, 0.27]],
      ["legR", "legRB", [-0.21, 0.06, -0.21]],
      ["armL", "armLB", [0.41, 0.08, 0.27]],
      ["legL", "legLB", [0.21, 0.06, -0.21]],
    ],
    "size": 13.127547197231783,
    "main": "body",
    "color": 16525708,
    "scale": 0.7339307707232979,
    "width": 0.7701030294780801,
    "depth": 0.5101287399568584,
  },
  "chua": {
    "parents": {
      "head": "cerv4",
      "legRB": "legR",
      "legRP": "legRB",
      "armR": "body",
      "armRB": "armR",
      "armRP": "armRB",
      "legLB": "legL",
      "legLP": "legLB",
      "armL": "body",
      "armLB": "armL",
      "armLP": "armLB",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "jawbone": "head",
      "jowlR": "head",
      "pinnaR": "head",
      "jowlL": "head",
      "pinnaL": "head",
    },
    "legs": [],
    "feet": [
      ["legR", "legRB", [-0.12179999999999999, 0.06, -0.02]],
      ["legL", "legLB", [0.12179999999999999, 0.06, -0.02]],
    ],
    "size": 24.921140354170692,
    "main": "body",
    "color": 12530413,
    "scale": 0.800074540093329,
    "width": 0.6765913876637715,
    "depth": 0.5270775016977112,
  },
  "no": {
    "parents": {
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "k4": "h4",
      "t4": "k4",
      "cl4": "t4",
      "k5": "h5",
      "t5": "k5",
      "cl5": "t5",
      "k6": "h6",
      "t6": "k6",
      "cl6": "t6",
      "k7": "h7",
      "t7": "k7",
      "cl7": "t7",
      "head": "cerv4",
      "fangR": "head",
      "fangL": "head",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "labrum": "head",
      "jawbone": "head",
      "jowlR": "head",
      "palpAR": "head",
      "palpBR": "palpAR",
      "jowlL": "head",
      "palpAL": "head",
      "palpBL": "palpAL",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.37799999999999995, 0.0, -0.3616], 0.0],
      ["h1", "k1", "t1", [-0.442, 0.0, -0.12053333333333333], 0.514],
      ["h2", "k2", "t2", [-0.442, 0.0, 0.1205333333333333], 0.028],
      ["h3", "k3", "t3", [-0.37799999999999995, 0.0, 0.3616], 0.542],
      ["h4", "k4", "t4", [0.37799999999999995, 0.0, -0.3616], 0.5],
      ["h5", "k5", "t5", [0.442, 0.0, -0.12053333333333333], 0.014],
      ["h6", "k6", "t6", [0.442, 0.0, 0.1205333333333333], 0.528],
      ["h7", "k7", "t7", [0.37799999999999995, 0.0, 0.3616], 0.042],
    ],
    "feet": [],
    "size": 5.085940151880758,
    "main": "body",
    "color": 16750361,
    "scale": 0.9390298997969384,
    "width": 0.4616575150140451,
    "depth": 0.5356449781702497,
  },
  "giap": {
    "parents": {
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "k4": "h4",
      "t4": "k4",
      "cl4": "t4",
      "k5": "h5",
      "t5": "k5",
      "cl5": "t5",
      "head": "cerv4",
      "fangR": "head",
      "fangL": "head",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "labrum": "head",
      "jawbone": "head",
      "jowlR": "head",
      "palpAR": "head",
      "palpBR": "palpAR",
      "jowlL": "head",
      "palpAL": "head",
      "palpBL": "palpAL",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.36119999999999997, 0.0, -0.35029999999999994], 0.0],
      ["h1", "k1", "t1", [-0.43, 0.0, 0.0], 0.514],
      ["h2", "k2", "t2", [-0.36119999999999997, 0.0, 0.35029999999999994], 0.028],
      ["h3", "k3", "t3", [0.36119999999999997, 0.0, -0.35029999999999994], 0.5],
      ["h4", "k4", "t4", [0.43, 0.0, 0.0], 0.014],
      ["h5", "k5", "t5", [0.36119999999999997, 0.0, 0.35029999999999994], 0.528],
    ],
    "feet": [],
    "size": 9.069865081831733,
    "main": "body",
    "color": 16721299,
    "scale": 1.0,
    "width": 0.5065915519735965,
    "depth": 0.4898143349509649,
  },
  "gai": {
    "parents": {
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "k4": "h4",
      "t4": "k4",
      "cl4": "t4",
      "k5": "h5",
      "t5": "k5",
      "cl5": "t5",
      "head": "cerv4",
      "fangR": "head",
      "fangL": "head",
      "crest0": "body",
      "crest1": "body",
      "crest2": "body",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "labrum": "head",
      "jawbone": "head",
      "jowlR": "head",
      "palpAR": "head",
      "palpBR": "palpAR",
      "jowlL": "head",
      "palpAL": "head",
      "palpBL": "palpAL",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.41159999999999997, 0.0, -0.3729], 0.0],
      ["h1", "k1", "t1", [-0.49, 0.0, 0.0], 0.514],
      ["h2", "k2", "t2", [-0.41159999999999997, 0.0, 0.3729], 0.028],
      ["h3", "k3", "t3", [0.41159999999999997, 0.0, -0.3729], 0.5],
      ["h4", "k4", "t4", [0.49, 0.0, 0.0], 0.014],
      ["h5", "k5", "t5", [0.41159999999999997, 0.0, 0.3729], 0.528],
    ],
    "feet": [],
    "size": 6.80335291342713,
    "main": "body",
    "color": 16523361,
    "scale": 0.8750894772006631,
    "width": 0.5095046109920702,
    "depth": 0.5879927747215138,
  },
  "te": {
    "parents": {
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "orb": "body",
      "head": "cerv4",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "jawbone": "head",
      "jowlR": "head",
      "pinnaR": "head",
      "jowlL": "head",
      "pinnaL": "head",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.294, 0.0, -0.3051], 0.0],
      ["h1", "k1", "t1", [-0.294, 0.0, 0.3051], 0.514],
      ["h2", "k2", "t2", [0.294, 0.0, -0.3051], 0.5],
      ["h3", "k3", "t3", [0.294, 0.0, 0.3051], 0.014],
    ],
    "feet": [],
    "size": 7.606008627303995,
    "main": "body",
    "color": 2293739,
    "scale": 1.0,
    "width": 0.3135036721306308,
    "depth": 0.40539436862526174,
  },
  "me": {
    "parents": {
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "k4": "h4",
      "t4": "k4",
      "cl4": "t4",
      "k5": "h5",
      "t5": "k5",
      "cl5": "t5",
      "k6": "h6",
      "t6": "k6",
      "cl6": "t6",
      "k7": "h7",
      "t7": "k7",
      "cl7": "t7",
      "k8": "h8",
      "t8": "k8",
      "cl8": "t8",
      "k9": "h9",
      "t9": "k9",
      "cl9": "t9",
      "head": "cerv4",
      "fangR": "head",
      "fangL": "head",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "labrum": "head",
      "jawbone": "head",
      "jowlR": "head",
      "palpAR": "head",
      "palpBR": "palpAR",
      "jowlL": "head",
      "palpAL": "head",
      "palpBL": "palpAL",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.4368, 0.0, -0.41809999999999997], 0.0],
      ["h1", "k1", "t1", [-0.49920000000000003, 0.0, -0.20904999999999999], 0.514],
      ["h2", "k2", "t2", [-0.52, 0.0, 0.0], 0.028],
      ["h3", "k3", "t3", [-0.49920000000000003, 0.0, 0.20904999999999999], 0.542],
      ["h4", "k4", "t4", [-0.4368, 0.0, 0.41809999999999997], 0.056],
      ["h5", "k5", "t5", [0.4368, 0.0, -0.41809999999999997], 0.5],
      ["h6", "k6", "t6", [0.49920000000000003, 0.0, -0.20904999999999999], 0.014],
      ["h7", "k7", "t7", [0.52, 0.0, 0.0], 0.528],
      ["h8", "k8", "t8", [0.49920000000000003, 0.0, 0.20904999999999999], 0.042],
      ["h9", "k9", "t9", [0.4368, 0.0, 0.41809999999999997], 0.556],
    ],
    "feet": [],
    "size": 14.778515094896173,
    "main": "body",
    "color": 16748568,
    "scale": 0.8707546507949658,
    "width": 0.5765817795716007,
    "depth": 0.5349851112640914,
  },
  "phi": {
    "parents": {
      "finR": "body",
      "podR0": "finR",
      "podR1": "finR",
      "finL": "body",
      "podL0": "finL",
      "podL1": "finL",
      "head": "cerv4",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "jawbone": "head",
      "jowlR": "head",
      "pinnaR": "head",
      "jowlL": "head",
      "pinnaL": "head",
    },
    "legs": [],
    "feet": [],
    "size": 17.492869578130573,
    "main": "body",
    "color": 16609587,
    "scale": 0.72,
    "width": 0.5832829973611218,
    "depth": 0.4766816183959735,
  },
  "s04": {
    "parents": {
      "regalia": "head",
      "mantleR": "chest",
      "mantleL": "chest",
      "cerv0": "neck",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "head": "cerv4",
      "jawbone": "head",
      "jowlR": "head",
      "pinnaR": "head",
      "jowlL": "head",
      "pinnaL": "head",
    },
    "legs": [],
    "feet": [],
    "size": 32.28325543754847,
    "main": "body",
    "color": 13779455,
    "scale": 0.72,
    "width": 0.5777999716225605,
    "depth": 0.45300301820737937,
  },
  "s05": {
    "parents": {
      "head": "cerv4",
      "mantR": "body",
      "mantRB": "mantR",
      "wingR": "body",
      "wingRB": "wingR",
      "wingRC": "wingRB",
      "mantL": "body",
      "mantLB": "mantL",
      "wingL": "body",
      "wingLB": "wingL",
      "wingLC": "wingLB",
      "halo": "body",
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "wave": "body",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "jawbone": "head",
      "jowlR": "head",
      "pinnaR": "head",
      "jowlL": "head",
      "pinnaL": "head",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.1932, 0.0, -0.10169999999999998], 0.0],
      ["h1", "k1", "t1", [-0.1932, 0.0, 0.10169999999999998], 0.514],
      ["h2", "k2", "t2", [0.1932, 0.0, -0.10169999999999998], 0.5],
      ["h3", "k3", "t3", [0.1932, 0.0, 0.10169999999999998], 0.014],
    ],
    "feet": [],
    "size": 36.90011902096089,
    "main": "body",
    "color": 13129471,
    "scale": 0.72,
    "width": 0.5865513335747463,
    "depth": 0.4365857694278701,
  },
  "s06": {
    "parents": {
      "head": "cerv4",
      "jawbone": "head",
      "FRB": "FR",
      "FRP": "FRB",
      "BRB": "BR",
      "BRP": "BRB",
      "whipR": "body",
      "whipR1": "whipR",
      "whipR2": "whipR1",
      "FLB": "FL",
      "FLP": "FLB",
      "BLB": "BL",
      "BLP": "BLB",
      "whipL": "body",
      "whipL1": "whipL",
      "whipL2": "whipL1",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "jowlR": "head",
      "barbR": "head",
      "jowlL": "head",
      "barbL": "head",
      "larynx": "head",
    },
    "legs": [],
    "feet": [
      ["FR", "FRB", [-0.26, 0.05, 0.29]],
      ["BR", "BRB", [-0.2, 0.05, -0.31]],
      ["FL", "FLB", [0.26, 0.05, 0.29]],
      ["BL", "BLB", [0.2, 0.05, -0.31]],
    ],
    "size": 32.80006502713911,
    "main": "body",
    "color": 16748598,
    "scale": 0.834070911548473,
    "width": 0.41441985404268333,
    "depth": 0.5413636705569548,
  },
  "s07": {
    "parents": {
      "seg1": "body",
      "link1": "seg1",
      "seg2": "link1",
      "link2": "seg2",
      "head": "link2",
      "neckD": "head",
      "drill": "neckD",
      "tooth0": "drill",
      "tooth1": "drill",
      "tooth2": "drill",
      "tooth3": "drill",
      "tooth4": "drill",
      "tooth5": "drill",
      "tooth6": "drill",
      "tooth7": "drill",
      "tooth8": "drill",
      "tooth9": "drill",
      "tooth10": "drill",
      "tooth11": "drill",
      "tooth12": "drill",
      "tooth13": "drill",
      "tooth14": "drill",
      "tooth15": "drill",
      "tooth16": "drill",
      "tooth17": "drill",
      "tooth18": "drill",
      "tooth19": "drill",
      "tooth20": "drill",
      "tooth21": "drill",
      "tooth22": "drill",
      "tooth23": "drill",
      "petal0": "drill",
      "tip0": "petal0",
      "petal1": "drill",
      "tip1": "petal1",
      "petal2": "drill",
      "tip2": "petal2",
      "petal3": "drill",
      "tip3": "petal3",
      "petal4": "drill",
      "tip4": "petal4",
      "petal5": "drill",
      "tip5": "petal5",
      "petal6": "drill",
      "tip6": "petal6",
      "petal7": "drill",
      "tip7": "petal7",
    },
    "legs": [],
    "feet": [],
    "size": 32.8,
    "main": "body",
    "color": 3648255,
    "scale": 0.7393036215339062,
    "width": 0.4283857258800868,
    "depth": 0.6107593310972916,
  },
  "s08": {
    "parents": {
      "jaw": "body",
      "ray0": "body",
      "ray1": "body",
      "ray2": "body",
      "ray3": "body",
      "ray4": "body",
      "ray5": "body",
      "ray6": "body",
      "ray7": "body",
      "aegis": "body",
      "petal0": "jaw",
      "tip0": "petal0",
      "petal1": "jaw",
      "tip1": "petal1",
      "petal2": "jaw",
      "tip2": "petal2",
      "petal3": "jaw",
      "tip3": "petal3",
      "petal4": "jaw",
      "tip4": "petal4",
      "petal5": "jaw",
      "tip5": "petal5",
      "petal6": "jaw",
      "tip6": "petal6",
      "petal7": "jaw",
      "tip7": "petal7",
    },
    "legs": [],
    "feet": [],
    "size": 40.7000005773795,
    "main": "body",
    "color": 4824831,
    "scale": 0.7773480960076949,
    "width": 0.5116772624150385,
    "depth": 0.4277740036399301,
  },
  "s09": {
    "parents": {
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "k4": "h4",
      "t4": "k4",
      "cl4": "t4",
      "k5": "h5",
      "t5": "k5",
      "cl5": "t5",
      "head": "cerv4",
      "fangR": "head",
      "fangL": "head",
      "cannons": "body",
      "sacs": "body",
      "lobe0": "sacs",
      "lobe1": "sacs",
      "lobe2": "sacs",
      "lobe3": "sacs",
      "lobe4": "sacs",
      "lobe5": "sacs",
      "lobe6": "sacs",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "labrum": "head",
      "jawbone": "head",
      "jowlR": "head",
      "palpAR": "head",
      "palpBR": "palpAR",
      "jowlL": "head",
      "palpAL": "head",
      "palpBL": "palpAL",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.3864, 0.0, -0.32769999999999994], 0.0],
      ["h1", "k1", "t1", [-0.46, 0.0, 0.0], 0.514],
      ["h2", "k2", "t2", [-0.3864, 0.0, 0.32769999999999994], 0.028],
      ["h3", "k3", "t3", [0.3864, 0.0, -0.32769999999999994], 0.5],
      ["h4", "k4", "t4", [0.46, 0.0, 0.0], 0.014],
      ["h5", "k5", "t5", [0.3864, 0.0, 0.32769999999999994], 0.528],
    ],
    "feet": [],
    "size": 34.2,
    "main": "body",
    "color": 16750120,
    "scale": 0.9112223570473007,
    "width": 0.5194641733274347,
    "depth": 0.4399965815715667,
  },
  "s10": {
    "parents": {
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "head": "cerv4",
      "tanks": "body",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "jowlR": "head",
      "jowlL": "head",
      "nozzle0": "head",
      "nozzle1": "nozzle0",
      "nozzle2": "nozzle1",
      "nozzle3": "nozzle2",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.2688, 0.0, -0.2825], 0.0],
      ["h1", "k1", "t1", [-0.2688, 0.0, 0.2825], 0.514],
      ["h2", "k2", "t2", [0.2688, 0.0, -0.2825], 0.5],
      ["h3", "k3", "t3", [0.2688, 0.0, 0.2825], 0.014],
    ],
    "feet": [],
    "size": 32.79991641724274,
    "main": "body",
    "color": 11205139,
    "scale": 0.7815219904531165,
    "width": 0.30538205143981634,
    "depth": 0.4727185803219836,
  },
  "s11": {
    "parents": {
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "k4": "h4",
      "t4": "k4",
      "cl4": "t4",
      "k5": "h5",
      "t5": "k5",
      "cl5": "t5",
      "k6": "h6",
      "t6": "k6",
      "cl6": "t6",
      "k7": "h7",
      "t7": "k7",
      "cl7": "t7",
      "fume0": "body",
      "fume1": "body",
      "fume2": "body",
      "fume3": "body",
      "fume4": "body",
      "fume5": "body",
      "fume6": "body",
      "fume7": "body",
      "fume8": "body",
      "vertebra0": "body",
      "vertebra1": "vertebra0",
      "vertebra2": "vertebra1",
      "vertebra3": "vertebra2",
      "vertebra4": "vertebra3",
      "head": "vertebra4",
      "cheekR": "head",
      "fangR": "head",
      "tuskR": "fangR",
      "palpR": "head",
      "cheekL": "head",
      "fangL": "head",
      "tuskL": "fangL",
      "palpL": "head",
      "jawbone": "head",
      "gullet": "head",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.42839999999999995, 0.0, -0.4633], 0.0],
      ["h1", "k1", "t1", [-0.5009333333333333, 0.0, -0.15443333333333334], 0.514],
      ["h2", "k2", "t2", [-0.5009333333333333, 0.0, 0.1544333333333333], 0.028],
      ["h3", "k3", "t3", [-0.42839999999999995, 0.0, 0.4633], 0.542],
      ["h4", "k4", "t4", [0.42839999999999995, 0.0, -0.4633], 0.5],
      ["h5", "k5", "t5", [0.5009333333333333, 0.0, -0.15443333333333334], 0.014],
      ["h6", "k6", "t6", [0.5009333333333333, 0.0, 0.1544333333333333], 0.528],
      ["h7", "k7", "t7", [0.42839999999999995, 0.0, 0.4633], 0.042],
    ],
    "feet": [],
    "size": 40.0,
    "main": "body",
    "color": 12971046,
    "scale": 0.9231601496590716,
    "width": 0.5845312974127873,
    "depth": 0.5728627839247034,
  },
  "b01": {
    "parents": {
      "head": "cerv4",
      "jawbone": "head",
      "legRB": "legR",
      "legRP": "legRB",
      "armR": "body",
      "armRB": "armR",
      "armRP": "armRB",
      "blade": "armR",
      "legLB": "legL",
      "legLP": "legLB",
      "armL": "body",
      "armLB": "armL",
      "armLP": "armLB",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "jowlR": "head",
      "barbR": "head",
      "jowlL": "head",
      "barbL": "head",
      "larynx": "head",
    },
    "legs": [],
    "feet": [
      ["legR", "legRB", [-0.20010000000000003, 0.06, -0.02]],
      ["legL", "legLB", [0.20010000000000003, 0.06, -0.02]],
    ],
    "size": 98.4,
    "main": "body",
    "color": 11750143,
    "scale": 0.72,
    "width": 0.6586511506527545,
    "depth": 0.47871814099773513,
  },
  "b02": {
    "parents": {
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "halo": "body",
      "cloakR": "body",
      "cloakL": "body",
      "reflection": "body",
      "head": "cerv4",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "jawbone": "head",
      "jowlR": "head",
      "pinnaR": "head",
      "jowlL": "head",
      "pinnaL": "head",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.3024, 0.0, -0.3051], 0.0],
      ["h1", "k1", "t1", [-0.3024, 0.0, 0.3051], 0.514],
      ["h2", "k2", "t2", [0.3024, 0.0, -0.3051], 0.5],
      ["h3", "k3", "t3", [0.3024, 0.0, 0.3051], 0.014],
    ],
    "feet": [],
    "size": 112.0,
    "main": "body",
    "color": 10020591,
    "scale": 0.8371936182161263,
    "width": 0.3752004964029413,
    "depth": 0.4020575320643508,
  },
  "b03": {
    "parents": {
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "k4": "h4",
      "t4": "k4",
      "cl4": "t4",
      "k5": "h5",
      "t5": "k5",
      "cl5": "t5",
      "k6": "h6",
      "t6": "k6",
      "cl6": "t6",
      "k7": "h7",
      "t7": "k7",
      "cl7": "t7",
      "ring": "body",
      "orb": "body",
      "disk": "body",
      "stones": "body",
      "event": "body",
      "petal0": "ring",
      "tip0": "petal0",
      "petal1": "ring",
      "tip1": "petal1",
      "petal2": "ring",
      "tip2": "petal2",
      "petal3": "ring",
      "tip3": "petal3",
      "petal4": "ring",
      "tip4": "petal4",
      "petal5": "ring",
      "tip5": "petal5",
      "petal6": "ring",
      "tip6": "petal6",
      "petal7": "ring",
      "tip7": "petal7",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.3948, 0.0, -0.3616], 0.0],
      ["h1", "k1", "t1", [-0.4616444444444444, 0.0, -0.12053333333333333], 0.514],
      ["h2", "k2", "t2", [-0.4616444444444444, 0.0, 0.1205333333333333], 0.028],
      ["h3", "k3", "t3", [-0.3948, 0.0, 0.3616], 0.542],
      ["h4", "k4", "t4", [0.3948, 0.0, -0.3616], 0.5],
      ["h5", "k5", "t5", [0.4616444444444444, 0.0, -0.12053333333333333], 0.014],
      ["h6", "k6", "t6", [0.4616444444444444, 0.0, 0.1205333333333333], 0.528],
      ["h7", "k7", "t7", [0.3948, 0.0, 0.3616], 0.042],
    ],
    "feet": [],
    "size": 98.4,
    "main": "body",
    "color": 13323263,
    "scale": 0.8504496622823068,
    "width": 0.48361790376054103,
    "depth": 0.4497004793582686,
  },
  "b04": {
    "parents": {
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "crown": "body",
      "pillar0": "body",
      "pillar1": "body",
      "pillar2": "body",
      "pillar3": "body",
      "petal0": "crown",
      "tip0": "petal0",
      "petal1": "crown",
      "tip1": "petal1",
      "petal2": "crown",
      "tip2": "petal2",
      "petal3": "crown",
      "tip3": "petal3",
      "petal4": "crown",
      "tip4": "petal4",
      "petal5": "crown",
      "tip5": "petal5",
      "petal6": "crown",
      "tip6": "petal6",
      "petal7": "crown",
      "tip7": "petal7",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.3696, 0.0, -0.38419999999999993], 0.0],
      ["h1", "k1", "t1", [-0.3696, 0.0, 0.38419999999999993], 0.514],
      ["h2", "k2", "t2", [0.3696, 0.0, -0.38419999999999993], 0.5],
      ["h3", "k3", "t3", [0.3696, 0.0, 0.38419999999999993], 0.014],
    ],
    "feet": [],
    "size": 98.4,
    "main": "body",
    "color": 13713663,
    "scale": 0.7625775383367684,
    "width": 0.48852807069973797,
    "depth": 0.5741759185453756,
  },
  "o_quai": {
    "parents": {
      "core": "body",
      "ray0": "body",
      "ray1": "body",
      "ray2": "body",
      "ray3": "body",
      "ray4": "body",
      "ray5": "body",
      "ray6": "body",
      "ray7": "body",
      "ray8": "body",
      "petal0": "core",
      "tip0": "petal0",
      "petal1": "core",
      "tip1": "petal1",
      "petal2": "core",
      "tip2": "petal2",
      "petal3": "core",
      "tip3": "petal3",
      "petal4": "core",
      "tip4": "petal4",
      "petal5": "core",
      "tip5": "petal5",
      "petal6": "core",
      "tip6": "petal6",
      "petal7": "core",
      "tip7": "petal7",
    },
    "legs": [],
    "feet": [],
    "size": 30.799683640402538,
    "main": "body",
    "color": 16722348,
    "scale": 0.72,
    "width": 0.5517745517534283,
    "depth": 0.5425020159130947,
  },
  "b02c": {
    "parents": {
      "k0": "h0",
      "t0": "k0",
      "cl0": "t0",
      "k1": "h1",
      "t1": "k1",
      "cl1": "t1",
      "k2": "h2",
      "t2": "k2",
      "cl2": "t2",
      "k3": "h3",
      "t3": "k3",
      "cl3": "t3",
      "halo": "body",
      "cloakR": "body",
      "cloakL": "body",
      "head": "cerv4",
      "cerv0": "body",
      "cerv1": "cerv0",
      "cerv2": "cerv1",
      "cerv3": "cerv2",
      "cerv4": "cerv3",
      "jawbone": "head",
      "jowlR": "head",
      "pinnaR": "head",
      "jowlL": "head",
      "pinnaL": "head",
    },
    "legs": [
      ["h0", "k0", "t0", [-0.3024, 0.0, -0.3051], 0.0],
      ["h1", "k1", "t1", [-0.3024, 0.0, 0.3051], 0.514],
      ["h2", "k2", "t2", [0.3024, 0.0, -0.3051], 0.5],
      ["h3", "k3", "t3", [0.3024, 0.0, 0.3051], 0.014],
    ],
    "feet": [],
    "size": 56.9,
    "main": "body",
    "color": 7979775,
    "scale": 0.8828052213175324,
    "width": 0.3752004964029413,
    "depth": 0.40205753206435063,
  },
  "spore": {
    "parents": {
      "ray0": "body",
      "ray1": "body",
      "ray2": "body",
      "ray3": "body",
      "ray4": "body",
      "ray5": "body",
      "ray6": "body",
      "ray7": "body",
      "ray8": "body",
      "tail0": "body",
      "tail1": "body",
      "petal0": "body",
      "tip0": "petal0",
      "petal1": "body",
      "tip1": "petal1",
      "petal2": "body",
      "tip2": "petal2",
      "petal3": "body",
      "tip3": "petal3",
      "petal4": "body",
      "tip4": "petal4",
      "petal5": "body",
      "tip5": "petal5",
      "petal6": "body",
      "tip6": "petal6",
      "petal7": "body",
      "tip7": "petal7",
    },
    "legs": [],
    "feet": [],
    "size": 4.3000618125,
    "main": "body",
    "color": 16742167,
    "scale": 1.0,
    "width": 0.37161346992104466,
    "depth": 0.3771402915926418,
  },
  "tunnel": {
    "parents": {
      "core": "body",
      "ray0": "body",
      "ray1": "body",
      "ray2": "body",
      "ray3": "body",
      "ray4": "body",
      "ray5": "body",
      "ray6": "body",
      "ray7": "body",
      "ray8": "body",
      "petal0": "core",
      "tip0": "petal0",
      "petal1": "core",
      "tip1": "petal1",
      "petal2": "core",
      "tip2": "petal2",
      "petal3": "core",
      "tip3": "petal3",
      "petal4": "core",
      "tip4": "petal4",
      "petal5": "core",
      "tip5": "petal5",
      "petal6": "core",
      "tip6": "petal6",
      "petal7": "core",
      "tip7": "petal7",
    },
    "legs": [],
    "feet": [],
    "size": 12.86001307149327,
    "main": "body",
    "color": 14043388,
    "scale": 0.8925749275284597,
    "width": 0.5288728190734053,
    "depth": 0.5198863406810387,
  },
  "wall": {
    "parents": {
      "ray0": "body",
      "ray1": "body",
      "ray2": "body",
      "ray3": "body",
      "ray4": "body",
      "ray5": "body",
      "petal0": "body",
      "tip0": "petal0",
      "petal1": "body",
      "tip1": "petal1",
      "petal2": "body",
      "tip2": "petal2",
      "petal3": "body",
      "tip3": "petal3",
      "petal4": "body",
      "tip4": "petal4",
      "petal5": "body",
      "tip5": "petal5",
      "petal6": "body",
      "tip6": "petal6",
      "petal7": "body",
      "tip7": "petal7",
    },
    "legs": [],
    "feet": [],
    "size": 11.8,
    "main": "body",
    "color": 13906175,
    "scale": 0.7734120473710279,
    "width": 0.3843308398224599,
    "depth": 0.3221408752975029,
  },
};
const d22Palette = {
  "bo": [[0.8784, 0.0863, 0.6118], [1.0, 0.0745, 0.5608], 0, 0, 0],
  "khuyen": [[0.5922, 0.2588, 0.7882], [1.0, 0.6863, 0.1961], 0.7, 0, 0],
  "coc": [[0.8706, 0.0902, 0.2431], [1, 0.09, 0.46], 0.7, 1, 0],
  "doi": [[0.6588, 0.2706, 0.7412], [1.0, 0.6353, 0.0784], 0.7, 0, 0],
  "cu": [[0.8824, 0.1451, 0.5137], [1.0, 0.2588, 0.2], 0.7, 0, 0],
  "chua": [[0.7216, 0.1608, 0.9333], [1.0, 0.1569, 0.7412], 0.7, 0, 0],
  "no": [[0.9294, 0.5098, 0.0392], [1.0, 0.8392, 0.2627], 0.7, 1, 0],
  "giap": [[0.6549, 0.1294, 0.349], [1.0, 0.2588, 0.4863], 0.7, 0, 1],
  "gai": [[0.898, 0.1255, 0.4039], [1.0, 0.6235, 0.1098], 0.7, 0, 0],
  "te": [[0.1569, 0.8314, 0.7333], [0.3843, 1.0, 0.9373], 0.7, 0, 0],
  "me": [[0.9216, 0.4706, 0.0667], [1.0, 0.7451, 0.1294], 0.7, 1, 1],
  "phi": [[0.8392, 0.3922, 0.2118], [1.0, 0.5804, 0.1333], 0.7, 0, 0],
  "s04": [[0.702, 0.1608, 0.8667], [0.949, 0.5176, 1.0], 0.8, 0, 0],
  "s05": [[0.6588, 0.2078, 0.8235], [1.0, 0.4824, 0.9373], 0.8, 0, 0],
  "s06": [[0.98, 0.31, 0.091], [1.0, 0.6275, 0.1373], 0.8, 0, 1],
  "s07": [[0.22, 0.58, 0.87], [1.0, 0.6824, 0.2039], 0.8, 0, 1],
  "s08": [[0.1412, 0.3922, 0.8118], [0.451, 0.8745, 1.0], 0.8, 1, 0],
  "s09": [[0.949, 0.5137, 0.098], [1.0, 0.8627, 0.349], 0.8, 1, 1],
  "s10": [[0.5294, 0.7843, 0.0353], [0.8745, 1.0, 0.2824], 0.8, 1, 0],
  "s11": [[0.68, 0.88, 0.11], [0.8863, 0.9647, 0.1922], 0.81, 1, 1],
  "b01": [[0.6471, 0.2863, 0.8314], [1, 0.45, 0.04], 0.9, 0, 0],
  "b02": [[0.4627, 0.8275, 0.8667], [0.7373, 1.0, 0.9569], 0.9, 0, 0],
  "b03": [[0.7098, 0.2118, 0.8784], [0.9647, 0.5216, 1.0], 0.9, 0, 0],
  "b04": [[0.7765, 0.2549, 0.9569], [1.0, 0.4745, 0.1373], 0.9, 0, 1],
  "o_quai": [[0.9059, 0.0902, 0.5961], [1.0, 0.702, 0.1843], 0.7, 0, 0],
  "b02c": [[0.52, 0.74, 1], [0.7529, 0.898, 1.0], 0.7, 0, 0],
  "spore": [[0.9216, 0.4706, 0.0353], [1.0, 0.8549, 0.1922], 0.7, 1, 0],
  "tunnel": [[0.8275, 0.2471, 0.9333], [1.0, 0.5255, 0.0745], 0.7, 0, 0],
  "wall": [[0.7255, 0.2667, 0.902], [1.0, 0.5804, 1.0], 0.7, 0, 0],
};

function d22Material(T, key, tex) {
  const [a, b, c, d, e] = d22Palette[key];
  tex.colorSpace = T.NoColorSpace;
  let mat = new T.ShaderMaterial({
    uniforms: {
      stoneMap: { value: tex },
      gemTint: { value: new T.Vector3(...a) },
      sparkTint: { value: new T.Vector3(...b) },
      saved: { value: c },
      organic: { value: d },
      shell: { value: e },
    },
    vertexShader: `attribute float occl;
varying vec2 st;
varying vec3 nor,viewD;
varying float shade;
void main(){
 vec4 p=vec4(position,1.0);
 vec3 n=normal;
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 n=mat3(instanceMatrix)*n;
 #endif
 viewD=(modelViewMatrix*p).xyz;nor=normalMatrix*n;st=uv;shade=occl;
 gl_Position=projectionMatrix*modelViewMatrix*p;
}
`,
    fragmentShader: `uniform sampler2D stoneMap;
uniform vec3 gemTint, sparkTint;
uniform float saved, organic, shell;
varying vec2 st;
varying vec3 nor,viewD;
varying float shade;
vec3 illuminate(){
 vec3 s=texture2D(stoneMap,st).rgb;
 float band=(st.y-saved)*6.0/(1.0-saved);
 int id=int(floor(band));
 vec3 n=normalize(nor+vec3(0.,0.,.0001));
 if(n.z<0.)n=-n;
 vec3 V=vec3(0.,0.,1.);
 vec3 facet=normalize(cross(dFdx(viewD),dFdy(viewD))+vec3(.00000001));
 float rough=s.r;
 float vein=s.g;
 float line=s.b;
 vec2 bumps=clamp(vec2(dFdx(rough),dFdy(rough)),vec2(-.21),vec2(.21));
 vec3 b=normalize(n+vec3(bumps*(id==2?.74:1.14),0.));
 float ao=.22+.78*smoothstep(.04,.96,shade);
 float side=1.-clamp(dot(n,V),0.,1.);
 float rim=pow(side,3.2);
 vec3 L=normalize(vec3(-.65,.75,.38));
 float key=max(0.,dot(b,L));
 float edge=pow(max(0.,dot(b,normalize(vec3(.68,.62,-.39)))),2.);
 float white=pow(max(0.,dot(b,normalize(L+V))),42.);
 float spec=pow(max(0.,dot(b,normalize(vec3(.82,.4,.40)))),35.);
 float shine=pow(max(0.,dot(b,normalize(vec3(-.90,.38,.17)))),22.);
 vec3 light=vec3(.51,.49,.51)+vec3(.66,.69,.78)*key+vec3(.73,.56,.45)*edge;
 vec3 reflection=vec3(.89,.88,1.)*(white*.72+shine*.94)+vec3(1.,.86,.78)*spec*.6;
 vec3 border=vec3(.79,.78,1.)*(.17+.8*key+edge*.72)*rim;
 if(saved>.55){
  vec3 col=s;
  float lit=dot(col,vec3(.3,.56,.14));
  float grain=sin(st.x*513.+st.y*351.)*.035+sin(st.y*843.+st.x*372.)*.04;
  if(st.y>.80){
   float m=floor((st.y-.812)/.023+.02);
   float u=st.x,v=fract((st.y-.812)/.023);
   float folds=abs(sin(19.*u+2.*v));
   float fiss=pow(abs(sin(24.*u+v*9.+sin(u*49.-v*17.))),16.);
   vec3 rocky=texture2D(stoneMap,vec2(.024+.31*u,.818+.158*clamp(v*1.21,0.,1.))).rgb;
   float h=.13+.68*rocky.r+.07*folds+.08*v+grain;fiss=.96*rocky.g+.04*fiss;
   col=gemTint*h+gemTint*.48*fiss+vec3(.47)*(.87*fiss+pow(folds,20.)*.04);
   if(organic>.5)col=gemTint*(.11+.51*rocky.r+.62*rocky.g+.17*v)+sparkTint*.115*rocky.g;
   if(m>2.5)col=sparkTint*1.07;
   if(m>3.5)col=vec3(.87,.77,.64)*(.6+.45*folds);
   if(m>4.5)col=vec3(.037,.012,.026);
   if(saved>.75){
    if(m<1.5)col=vec3(.25,.225,.29)*(.52+rocky.r+.43*rocky.g)+gemTint*.085;
    if(abs(m-6.)<.35)col=gemTint*1.25+sparkTint*.36+vec3(.14);
   }
   if(m>6.5)col=vec3(1.,.51,.03)*h+vec3(.44,.21,.08)*fiss;
  }
  if(saved>.55&&st.y>.9455&&st.y<.950){
    vec2 localD=vec2(st.x,clamp((st.y-.946)/.003,0.,1.));
    vec3 scaleD=texture2D(stoneMap,vec2(.035,.07)+localD*vec2(.098,.095)).rgb;
    vec3 veinsD=texture2D(stoneMap,vec2(.026,.816)+localD*vec2(.31,.16)).rgb;
    float valueD=dot(scaleD,vec3(.33,.54,.13));
    col=mix(vec3(.19,.162,.17),vec3(.36,.31,.29),valueD)*(.44+veinsD.r)+scaleD*.26+vec3(.56,.36,.11)*veinsD.g*.41;
  }
  if(saved>.75&&st.y>.988)col=vec3(.81,.93,1.02);
  vec3 illum=vec3(.64,.61,.68)+vec3(.56,.59,.63)*key+vec3(.42,.34,.21)*edge;
  float rich=max(col.r,max(col.g,col.b))-min(col.r,min(col.g,col.b));
  vec3 finalD=col*illum*(.56+.55*ao)+reflection*(.11+.24*lit)*ao+border*.48*ao;
  finalD+=col*min(.55,rich*.84);
  if(saved>.75){
   float boss=step(.85,saved);
   finalD+=gemTint*(.094+.11*boss)*ao*pow(side,1.7)+sparkTint*(.19+.12*boss)*rim*ao;
   finalD+=reflection*.19;
  }
  return finalD;
 }
 if(band<0.)return s*(light*.82+.2)*(.56+.44*ao)+reflection*.46+border*.65;
 float strata=fract(band);
 float chip=pow(max(0.,vein),2.);
 vec3 rock=mix(vec3(.139,.122,.15),vec3(.31,.30,.36),shell);
 if(id==1)rock=mix(vec3(.245,.234,.281),vec3(.35,.34,.36),shell);
 if(id==5)rock=vec3(.156,.13,.143);
 if(id==4)rock=vec3(.86,.76,.64);
 vec3 outCol=rock*(.47+.84*rough)*light*(.26+.74*ao);
 outCol+=reflection*ao*(.16+.78*rough)+border*ao;
 outCol+=vec3(.76,.72,.81)*ao*(.04+key*.35+white*.54+edge*.32)*(line+chip);
 outCol+=gemTint*(.009+.103*vein)*(.95-ao*.59);
 if(id==1)outCol+=vec3(.90,.63,.36)*chip*(.18+.32*shell);
 if(id==1||id==0||id==5){
  float wear=smoothstep(.36,.89,vein)*(.22+.56*key+.28*edge);

  float crease=clamp(1.-abs(dot(facet,b)),0.,1.);
  float polish=pow(max(0.,dot(facet,normalize(vec3(-.56,.53,.63)))),16.);
  outCol+=vec3(.95,.86,.77)*(wear*.46+.47*line*(key+.07)+.37*crease*key)*ao;
  outCol+=vec3(.86,.84,1.)*(polish*.34+rim*.18)*ao;
  if(id==5)outCol+=gemTint*chip*.68;
 }
 if(id==2){
  float p=clamp(.065+rough*.86+key*.09,0.,1.2);
  float lit=p*p+.12*ao;
  vec3 crystal=mix(gemTint*vec3(.28,.13,.38),gemTint*1.13,lit);
  crystal+=mix(gemTint,vec3(1.),.51)*(.62*vein+.25*line+.48*rim)+reflection*.92;
  crystal+=vec3(.84,.83,1.)*(.58*smoothstep(.77,.99,rough)+.34*chip+rim*.27);
  float bead=max(0.,1.-side*side);
  vec3 sac=gemTint*(.25+rough*.86)*(.56+.55*bead);
  sac+=sparkTint*(.19*vein+.38*chip+.29*max(0.,rough-.39)) + reflection+.47*border;
  outCol=mix(crystal,sac,organic)*(.59+.41*ao);
 }
 if(id==3)outCol=sparkTint*(.79+.42*rough)+vec3(.83,.72,.48)*(.54*white+.43*chip+.14);
 return outCol;
}

void main(){
 vec3 lightD=illuminate();
 gl_FragColor=vec4(pow(max(lightD,vec3(0.)),vec3(2.2)),1.);
 #include <colorspace_fragment>
}`,
    side: T.DoubleSide,
  });
  mat.userData.art = true;
  mat.emissive = new T.Color(0);
  mat.emissiveIntensity = 0;
  mat.color = new T.Color(0xffffff);
  mat.map = tex;
  return mat;
}

function HiveKit(models, art, joint, rig, V, T) {
  for (const [key, cfg] of Object.entries(HiveConfig)) {
    if (!art[key] || cfg.fly) continue;
    models[key] = () => {
      const asset = art[key],
        root = new T.Group(),
        base = cfg.main,
        H = cfg.size,
        mat = d22Material(T, key, asset.tex),
        links = { ...cfg.parents },
        bones = {};
      const belongs = (parent, list) => {
        for (const j of list.split(" ")) if (asset.parts[j] && !links[j]) links[j] = parent;
      };
      if (key === "s04") {
        belongs("body", "chest tail orbit");
        belongs("chest", "neck paulL paulR armL armR");
        belongs("neck", "head");
        belongs("head", "jaw crown");
        for (let side of ["L", "R"]) {
          belongs("arm" + side, "fore" + side);
          belongs("fore" + side, "hand" + side);
        }
        belongs("handL", "shield");
        for (let h = 1; h <= 4; h++) {
          belongs("handR", "fr" + h + "a");
          belongs("fr" + h + "a", "fr" + h + "b");
        }
        for (let h = 0; h < 8; h++) {
          belongs("body", "sk" + h);
          belongs("sk" + h, "sk" + h + "b");
        }
      } else if (key === "s07") {
        belongs("body", "seg1");
        belongs("seg1", "seg2");
        belongs("seg2", "head");
        belongs("head", "drill");
      } else
        belongs(
          base,
          "wingR wingL head halo jaw orb crown cloakL cloakR sacs tanks cannons whipL whipR core"
        );
      if (key === "b01" || key === "chua") belongs(base, "armL armR");
      function make(j) {
        if (bones[j]) return bones[j];
        const parent = links[j] ? make(links[j]) : root;
        let o = joint(parent, j, V(...asset.joints[j]));
        o.add(new T.Mesh(asset.parts[j], mat));
        return (bones[j] = o);
      }
      for (let k in asset.parts) make(k);
      let fixed = ["tunnel", "wall", "o_quai"].includes(key),
        fly = ["doi", "phi", "s08", "spore", "s04"].includes(key);
      const { sin, cos, PI, abs, max, min } = Math,
        tau = 2 * PI;
      const smooth = (t) => {
        t = max(0, min(1, t));
        return t * t * (3 - 2 * t);
      };
      const start = (j) => V(...asset.joints[j]),
        scaled = (v) => V(...v).multiplyScalar(H);
      const legs = cfg.legs.map(([a, b, c, toe, phase]) => {
        let hip = start(a),
          knee = start(b),
          low = start(c),
          tip = scaled(toe),
          v = knee.clone().sub(hip),
          w = low.clone().sub(knee);
        return { a, b, c, hip, knee, low, tip, phase, v, w, l: v.length(), m: w.length() };
      });
      const feet = cfg.feet.map(([a, b, p]) => ({
        a,
        b,
        hip: start(a),
        bend: start(b),
        p: scaled(p),
      }));
      const pads = feet.map(({ b }) => {
        let pts = asset.parts[b].attributes.position,
          buf = [];
        for (let i = 0; i < pts.count; i++)
          if (pts.getY(i) < 0.135 * H) buf.push(V(pts.getX(i), pts.getY(i), pts.getZ(i)));
        return buf;
      });
      const station = key === "s07" || key === "coc" || key === "s06";
      function pose(J, clip, t) {
        let w = tau * t,
          m = clip === "walk",
          hit = clip === "attack",
          hurt = clip === "hurt",
          idle = clip === "idle",
          pulse = sin(w),
          stride = m ? pulse : 0,
          sway = idle ? pulse : 0,
          load = hit ? smooth(t / 0.31) * (1 - smooth((t - 0.32) / 0.19)) : 0,
          thrust = hit ? smooth((t - 0.29) / 0.2) * (1 - smooth((t - 0.51) / 0.49)) : 0,
          flinch = hurt ? smooth(t / 0.2) * (1 - smooth((t - 0.2) / 0.8)) : 0,
          open = hit ? sin(PI * t) ** 2 : 0,
          body = J[base],
          side = 1;
        let dy =
          (idle ? 0.006 * sway : m ? -0.009 * cos(2 * w) : 0) -
          0.019 * load +
          0.017 * thrust -
          0.022 * flinch;
        if (fly) dy += 0.024 * sin(w - 0.37) - 0.054 * thrust;
        if (fixed || key === "s07") dy = 0;
        body.position.y += H * dy;
        body.position.z += fixed ? 0 : H * (0.022 * thrust - 0.022 * flinch);
        body.rotation.x =
          fixed || station ? 0 : 0.033 * stride - 0.066 * load + 0.07 * thrust - 0.13 * flinch;
        if (station) body.position.y = body.userData.p0.y;
        body.rotation.z = station ? 0 : (m ? 0.027 * stride : 0) + 0.047 * flinch;
        if (J.head && key !== "s07") {
          J.head.rotation.y = 0.115 * sway - 0.035 * stride;
          J.head.rotation.x = -0.176 * load + 0.15 * thrust + 0.08 * flinch;
        }
        for (let i = 0; i < 3; i++) {
          let c = J["crest" + i];
          if (c) c.rotation.x = 0.058 * sin(w - 0.61 * i) + 0.29 * load - 0.26 * thrust;
        }
        for (let j = 0; j < 9; j++) {
          let o = J["ray" + j];
          if (!o) continue;
          let a = w - 0.79 * j;
          o.rotation.x = 0.117 * sin(a) + 0.23 * open;
          o.rotation.z = 0.081 * cos(a) + 0.29 * open * (j % 2 ? 1 : -1);
          if (J["ray" + j + "B"]) {
            let b = J["ray" + j + "B"];
            b.rotation.z = 0.31 * cos(a - 0.9) + 0.12 * thrust;
            b.rotation.x = 0.31 * sin(a - 0.7);
          }
        }
        for (let tag of ["L", "R"]) {
          side = tag === "L" ? 1 : -1;
          let f = J["fang" + tag];
          if (f) {
            f.rotation.y = side * (0.079 * pulse + 0.49 * load - 0.175 * thrust);
            f.rotation.x = 0.13 * open;
          }
          let wing = J["wing" + tag];
          if (wing) {
            let amp = key === "s05" ? 0.17 : 0.44;
            wing.rotation.z =
              side *
              amp *
              ((m ? 1 : 0.59) * sin(w) + 0.14 * sin(2 * w) + 0.54 * load - 0.69 * thrust);
            wing.rotation.y = side * (0.093 * cos(w) + 0.14 * open);
            J["wing" + tag + "B"].rotation.z = side * (amp * 0.085 * sin(w - 0.92) - 0.04 * thrust);
          }
        }
        for (let { a, b, c, hip, knee, low, tip, phase, v, w: shin, l, m: len } of legs) {
          let q = (t + phase) % 1,
            sw = q > 0.59 ? (q - 0.59) / 0.41 : 0;
          let span = legs.length >= 10 ? 0.108 : legs.length >= 8 ? 0.137 : 0.169;
          let dz = m ? span * (q <= 0.59 ? 0.5 - q / 0.59 : smooth(sw) - 0.5) : 0;
          let lift = m ? 0.067 * sin(PI * sw) ** 2 : 0;
          let up = hip.clone();
          up.y += H * dy;
          up.z += H * (0.023 * thrust - 0.019 * flinch);
          const end = low.clone();
          end.z += H * dz;
          end.y += H * lift;
          let line = end.clone().sub(up),
            D = line.length(),
            n = line.normalize(),
            along = (l * l - len * len + D * D) / (2 * D),
            height = Math.sqrt(max(0, l * l - along * along));
          let bend = knee.clone().sub(up);
          bend.addScaledVector(n, -bend.dot(n)).normalize();
          let mid = up.clone().addScaledVector(n, along).addScaledVector(bend, height);
          let A = J[a],
            B = J[b],
            C = J[c];
          A.position.copy(up);
          A.quaternion.setFromUnitVectors(v.clone().normalize(), mid.clone().sub(up).normalize());
          let inv = A.quaternion.clone().invert(),
            lower = end.clone().sub(mid);
          B.position.copy(mid).sub(up).applyQuaternion(inv).add(hip);
          let rot = new T.Quaternion().setFromUnitVectors(
            shin.clone().normalize(),
            lower.normalize()
          );
          B.quaternion.copy(inv).multiply(rot);
          C.position.copy(end).sub(mid).applyQuaternion(rot.clone().invert()).add(knee);
          C.quaternion.copy(rot).invert();
          C.rotateX(lift * 2.2);
          J["cl" + a.slice(1)].rotation.x = lift * (3.5 + 1.5 * cos(tau * sw));
        }
        for (let { a, b, hip, bend, p } of feet) {
          const phase =
              (a.endsWith("R") ? 0.5 : 0) + (a.startsWith("B") || a.startsWith("arm") ? 0.5 : 0),
            u = (t + phase) % 1,
            q = max(0, (u - 0.6) / 0.4),
            rise = m ? sin(PI * q) ** 2 : 0,
            foot = start(a + "P"),
            A = J[a],
            B = J[b],
            C = J[a + "P"],
            palm = a.startsWith("arm"),
            wind = palm ? load : 0;
          let up = hip.clone(),
            end = foot.clone(),
            leg = bend.clone().sub(hip),
            shin = foot.clone().sub(bend);
          let step = key === "coc" ? 0.098 : 0.168;
          end.z += H * (m ? step * (u < 0.6 ? 0.5 - u / 0.6 : smooth(q) - 0.5) : 0.112 * wind);
          end.y += H * ((key === "coc" ? 0.045 : 0.074) * rise + 0.001 + 0.315 * wind);
          up.y += H * (dy * 0.7 - 0.014 * load);
          up.z += H * 0.016 * thrust;
          const line = end.clone().sub(up),
            l = leg.length(),
            n = shin.length(),
            dist = line.length(),
            axis = line.normalize();
          if (dist > l + n - 0.0001) {
            up.addScaledVector(axis, dist - l - n + 0.0001);
          }
          let D = up.distanceTo(end),
            v = (l * l - n * n + D * D) / (2 * D),
            h = Math.sqrt(max(0, l * l - v * v));
          const pole = V(a.endsWith("L") ? 0.39 : -0.39, 0, palm || a[0] === "F" ? -1 : 1);
          pole.addScaledVector(axis, -pole.dot(axis)).normalize();
          const mid = up.clone().addScaledVector(axis, v).addScaledVector(pole, h);
          A.position.copy(up);
          A.quaternion.setFromUnitVectors(leg.normalize(), mid.clone().sub(up).normalize());
          let rot = new T.Quaternion().setFromUnitVectors(
            shin.normalize(),
            end.clone().sub(mid).normalize()
          );
          B.quaternion.copy(A.quaternion).invert().multiply(rot);
          C.quaternion.copy(rot).invert();
          C.rotateX(0.195 * rise - 0.47 * wind);
        }
        if (J.jawbone) J.jawbone.rotation.x = 0.064 * sin(w) + 0.48 * load + 0.225 * open;
        if (J.throat) J.throat.scale.setScalar(1 + 0.21 * load - 0.135 * thrust + 0.025 * pulse);
        for (let n = 0; n < 5; n++) {
          let j = J["lobe" + n];
          if (j) {
            j.rotation.z = 0.106 * sin(w - 0.8 * n) + 0.19 * load;
            j.rotation.x = -0.16 * open;
          }
          let tip = J["tail" + n];
          if (tip) tip.rotation.y = 0.21 * sin(w - n * 0.7) + 0.19 * load;
        }
        if (J.link1) {
          J.link1.rotation.z = 0.068 * sin(w - 0.5);
          J.link2.rotation.z = 0.075 * sin(w - 1.2);
        }
        for (let tag of ["L", "R"]) {
          if (J["wing" + tag + "C"])
            J["wing" + tag + "C"].rotation.z =
              (tag === "L" ? 1 : -1) * (0.046 * sin(w - 1.43) - 0.035 * thrust);
          if (J["whip" + tag + "1"]) {
            J["whip" + tag + "1"].rotation.x = 0.18 * sin(w - 0.78) - 0.26 * load;
            J["whip" + tag + "2"].rotation.x = 0.21 * sin(w - 1.36) + 0.35 * thrust;
          }
          if (J["arm" + tag + "P"] && key !== "cu")
            J["arm" + tag + "P"].rotation.x = -0.29 * load + 0.37 * thrust + 0.12 * stride;
        }
        if (key === "b01" || key === "chua") {
          for (let tag of ["L", "R"]) {
            let sign = tag === "L" ? 1 : -1,
              R = J["arm" + tag],
              F = J["arm" + tag + "B"];
            R.rotation.x =
              sign * 0.26 * stride - 0.055 * sway - (sign < 0 ? 1.87 : 1.02) * load - 0.67 * thrust;
            R.rotation.z = sign * (0.042 + 0.22 * load + 0.12 * thrust);
            F.rotation.x = -0.36 * load + 0.08 * thrust;
          }
          body.rotation.y = 0.078 * stride - 0.32 * load + 0.27 * thrust;
          if (J.blade) J.blade.rotation.z = 0.16 * load - 0.08 * thrust;
        }
        if (key === "khuyen" || key === "coc") {
          J.head.position.z += H * (0.018 * thrust - 0.007 * load);
          J.head.rotation.x -= 0.18 * load;
          if (key === "coc") J.head.scale.setScalar(1 + 0.127 * load - 0.055 * thrust);
        }
        if (key === "no" || key === "me") body.scale.setScalar(1 + 0.024 * pulse + 0.108 * open);
        if (key === "te") {
          J.orb.position.y += H * (0.026 * pulse + 0.07 * open);
          J.orb.rotation.y = w;
          J.orb.scale.setScalar(1 + 0.19 * open);
        }
        if (key === "s04") {
          J.chest.rotation.y = 0.09 * pulse + 0.24 * load;
          J.neck.rotation.x = 0.08 * sin(w - 0.48) - 0.16 * open;
          J.jaw.rotation.x = 0.38 * open;
          J.armR.rotation.x = -1.02 * open;
          J.foreR.rotation.x = -0.47 * thrust;
          J.armL.rotation.y = -0.38 * open;
          J.shield.rotation.y = -0.23 * open;
          J.tail.rotation.x = 0.14 * sin(w - 0.8);
          J.orbit.rotation.y = w;
          J.crown.rotation.y = 0.29 * pulse;
          for (let j = 0; j < 8; j++) {
            J["sk" + j].rotation.z = 0.093 * sin(w - j * 0.785);
            J["sk" + j + "b"].rotation.x = 0.14 * sin(w - j * 0.785 - 0.6) + 0.21 * open;
          }
          for (let j = 1; j <= 4; j++) {
            J["fr" + j + "a"].rotation.x = 0.19 * sin(w - j * 0.46) + 0.25 * load;
            J["fr" + j + "b"].rotation.x = 0.17 * sin(w - j * 0.46 - 0.4);
          }
        }
        for (let tag of ["L", "R"]) {
          for (let u = 0; u < 2; u++)
            if (J["pod" + tag + u])
              J["pod" + tag + u].position.y -= H * (0.009 * pulse + 0.09 * open);
          if (J["fin" + tag])
            J["fin" + tag].rotation.z = (tag === "L" ? 1 : -1) * (0.076 * pulse - 0.16 * open);
          if (J["mant" + tag]) {
            J["mant" + tag].rotation.x = 0.16 * stride - 1.1 * open;
            J["mant" + tag + "B"].rotation.x = 0.2 * sin(w - 0.4) - 0.58 * load;
          }
        }
        if (J.halo) {
          J.halo.rotation.z = w;
          J.halo.position.y += H * (0.019 * pulse + 0.05 * open);
          J.halo.scale.setScalar(1 + 0.17 * open);
        }
        if (J.cloakR) {
          J.cloakR.rotation.y = 0.135 * pulse + 0.39 * open;
          J.cloakL.rotation.y = -J.cloakR.rotation.y;
        }
        if (key === "s06") {
          J.whipR.rotation.x = -0.86 * load + 0.69 * thrust;
          J.whipL.rotation.x = -0.64 * load + 0.89 * thrust;
          J.whipL.rotation.z = 0.18 * pulse;
          J.whipR.rotation.z = -0.16 * sin(w - 0.56);
        }
        if (key === "s07") {
          J.seg1.rotation.z = 0.081 * pulse;
          J.seg2.rotation.z = 0.096 * sin(w - 0.8);
          J.head.rotation.z = 0.096 * sin(w - 1.4);
          J.seg1.rotation.x = -0.087 * load + 0.127 * thrust;
          J.seg2.rotation.x = -0.19 * load + 0.16 * thrust;
          J.head.rotation.x = 0.14 * thrust;
          J.drill.rotation.z = w * (hit ? 3 : 1);
          for (let i = 0; i < 14; i++) {
            let tooth = J["tooth" + i];
            if (tooth)
              tooth.quaternion.setFromAxisAngle(
                V(-sin((i * tau) / 14), cos((i * tau) / 14), 0),
                0.08 * pulse + 0.5 * load - 0.21 * thrust
              );
          }
        }
        if (key === "s08") {
          J.jaw.rotation.y = -0.25 * pulse;
          J.jaw.position.y -= H * 0.07 * open;
          body.scale.setScalar(1 + 0.026 * pulse + 0.089 * load);
        }
        if (key === "s09") {
          J.cannons.rotation.x = -0.26 * load + 0.14 * thrust;
          J.cannons.position.z -= H * 0.081 * thrust;
          J.sacs.scale.setScalar(1 + 0.046 * pulse + 0.18 * load);
        }
        if (key === "s10") {
          J.head.rotation.y += 0.39 * sin(2 * w) * open;
          J.tanks.scale.setScalar(1 + 0.035 * pulse + 0.083 * open);
        }
        if (key === "s11") {
          body.position.y -= H * 0.056 * thrust;
          body.scale.set(1 + 0.028 * thrust, 1 - 0.04 * thrust, 1 + 0.028 * thrust);
        }
        if (key === "b03") {
          J.ring.rotation.z = 0.08 * pulse + 0.28 * load;
          J.disk.rotation.y = w;
          J.stones.rotation.z = -w;
          J.orb.scale.setScalar(1 + 0.07 * pulse + 0.48 * open);
        }
        if (key === "b04") {
          J.crown.rotation.y = 0.145 * pulse + 0.68 * open;
          J.crown.position.y += H * (0.008 * pulse + 0.096 * load);
          body.position.y -= H * 0.052 * thrust;
        }
        if (J.regalia) {
          J.regalia.rotation.y = w;
          J.regalia.position.y += H * (0.021 * pulse + 0.056 * load);
          J.regalia.scale.setScalar(1 + 0.17 * open);
          J.mantleL.rotation.y = 0.12 * sway + 0.31 * load;
          J.mantleR.rotation.y = -J.mantleL.rotation.y;
          J.shield.rotation.z += 0.21 * thrust;
        }
        if (J.wave) {
          J.wave.scale.setScalar(1 + 0.11 * pulse + 0.48 * thrust);
          J.wave.rotation.x = 0.23 * sin(w + 0.45) + 0.46 * load;
        }
        if (J.aegis) {
          J.aegis.rotation.y = w;
          J.aegis.rotation.x = 0.23 * pulse;
          J.aegis.scale.setScalar(1 + 0.18 * thrust);
        }
        if (J.reflection) {
          J.reflection.rotation.z = -w;
          J.reflection.rotation.y = 0.42 * pulse;
          J.reflection.scale.setScalar(1 + 0.18 * open);
        }
        if (J.event) {
          J.event.rotation.y = -w;
          J.event.rotation.x = 0.22 + 0.17 * pulse;
          J.event.scale.setScalar(1 - 0.19 * load + 0.22 * thrust);
        }
        for (let u = 0; u < 9; u++) {
          let cloud = J["fume" + u],
            block = J["pillar" + u];
          if (cloud) {
            cloud.scale.y = 1 + 0.33 * sin(w + u * 1.7) + 0.57 * load;
            cloud.rotation.z = 0.27 * sin(w + u * 0.6);
            cloud.rotation.x = 0.25 * cos(w + u);
          }
          if (block) {
            block.position.y += H * (0.032 * sin(w + u * 1.57) + 0.145 * load - 0.11 * thrust);
            block.rotation.y = w;
            block.rotation.z = 0.1 * pulse;
          }
        }
        if (key === "s11") {
          // Successive cervical rotations keep the root attached while the snout leads.
          const breathe = idle || m,
            scan = idle ? 0.45 : m ? 0.138 : 0;
          const gather = hit ? smooth(t / 0.33) * (1 - smooth((t - 0.33) / 0.24)) : 0;
          const snap = hit ? smooth((t - 0.32) / 0.23) * (1 - smooth((t - 0.56) / 0.44)) : 0;
          const drop = hit ? smooth((t - 0.12) / 0.33) * (1 - smooth((t - 0.55) / 0.33)) : 0;
          const rot = (o, n, weight) => {
            let u = w - 0.12 * (5 - n),
              wave = breathe ? sin(u) : 0;
            o.rotation.order = "YXZ";
            o.rotation.y =
              weight *
              (scan * (wave + 0.062 * sin(3 * u) * (idle ? 1 : 0)) +
                0.24 * gather -
                0.14 * snap -
                0.18 * flinch);
            o.rotation.x =
              weight *
              ((idle ? 0.085 : m ? 0.093 : 0) * sin(2 * u + 0.25) -
                0.28 * gather +
                0.235 * snap +
                0.18 * flinch);
            o.rotation.z = weight * (0.082 * wave + 0.124 * gather - 0.09 * snap);
          };
          for (let n = 0; n < 5; n++) rot(J["vertebra" + n], n, 0.09 + 0.018 * n);
          rot(J.head, 5, 0.37);
          J.jawbone.rotation.x = 0.036 + 0.032 * pulse + 0.54 * drop + 0.12 * flinch;
          J.gullet.scale.set(
            1 + 0.09 * pulse + 0.26 * gather,
            1 + 0.07 * pulse + 0.24 * gather,
            1 + 0.11 * drop
          );
          for (let tag of ["L", "R"]) {
            let dir = tag === "L" ? 1 : -1;
            let a = J["fang" + tag],
              b = J["tusk" + tag],
              c = J["cheek" + tag],
              f = J["palp" + tag];
            a.rotation.y = dir * (0.048 * sin(w - 0.28) + 0.32 * drop - 0.104 * snap);
            a.rotation.x = -0.095 * gather + 0.085 * snap;
            b.rotation.z = dir * (0.052 * sin(w - 0.7) + 0.215 * gather - 0.23 * snap);
            c.rotation.y = -dir * (0.039 * sin(w - 0.47) + 0.205 * gather + 0.08 * drop);
            f.rotation.y = dir * (0.068 * sin(2 * w - 0.36) + 0.33 * drop - 0.16 * snap);
            f.rotation.x = 0.072 * sin(w - 0.46) + 0.16 * drop;
          }
        }
        if (J.cerv0) {
          const span =
            { khuyen: 0.41, coc: 0.16, s10: 0.18, b01: 0.23, doi: 0.34, s04: 0.2, cu: 0.24 }[key] ||
            0.295;
          for (let h = 0; h < 6; h++) {
            let j = h === 5 ? J.head : J["cerv" + h],
              s = h === 5 ? 0.34 : 0.092 + h * 0.02,
              u = w - (5 - h) * 0.14;
            j.rotation.order = "YXZ";
            j.rotation.y =
              s *
              ((idle ? span : m ? 0.105 : 0) * sin(u) +
                0.175 * load -
                0.082 * thrust -
                0.15 * flinch);
            j.rotation.x =
              s *
              ((idle ? 0.066 : m ? 0.085 : 0) * sin(2 * u + 0.3) -
                0.206 * load +
                0.179 * thrust +
                0.115 * flinch);
            j.rotation.z = s * (0.055 * sin(u + 0.5) + 0.079 * load - 0.062 * thrust);
          }
          for (let a of [-1, 1]) {
            let T = a > 0 ? "L" : "R",
              u = w + a * 0.23;
            for (let [name, bend, spread] of [
              ["jowl", 0.06, 0.19],
              ["barb", 0.05, 0.28],
              ["palpA", 0.124, 0.35],
              ["palpB", -0.19, -0.21],
              ["pinna", 0.077, -0.18],
            ]) {
              let j = J[name + T];
              if (!j) continue;
              j.rotation.y = a * (bend * sin(u - 0.48) + spread * open - 0.083 * thrust);
              j.rotation.x = bend * cos(u) + 0.14 * load - 0.095 * thrust;
            }
            if (J["lid" + T])
              J["lid" + T].rotation.x = 0.25 * Math.pow(0.5 + 0.5 * cos(u), 16) + 0.17 * flinch;
          }
          if (J.labrum) J.labrum.rotation.x = -0.043 * pulse - 0.154 * open;
          if (J.larynx) J.larynx.scale.setScalar(1 + 0.063 * pulse + 0.22 * load);
          for (let h = 0; h < 4; h++)
            if (J["nozzle" + h]) {
              J["nozzle" + h].rotation.x = 0.042 * sin(w - 0.37 * h) - 0.06 * load + 0.03 * thrust;
              J["nozzle" + h].rotation.y = 0.04 * cos(w - 0.4 * h);
            }
        }
        if (J.petal0) {
          const vertical = key === "b03" || key === "s07";
          if (key === "s07") {
            J.head.rotation.y = 0.135 * sway - 0.098 * load;
            J.neckD.rotation.y = 0.071 * sin(w - 0.49);
          }
          for (let h = 0; h < 8; h++) {
            let a = (h * tau) / 8,
              u = w - a,
              axis = vertical ? V(-sin(a), cos(a), 0) : V(-sin(a), 0, cos(a));
            J["petal" + h].quaternion.setFromAxisAngle(
              axis,
              (vertical ? 1 : -1) * (0.097 * sin(u) + 0.27 * load - 0.14 * thrust)
            );
            J["tip" + h].quaternion.setFromAxisAngle(axis, 0.148 * sin(u - 0.54) - 0.21 * open);
          }
        }
        if (J.core) J.core.scale.setScalar(1 + 0.076 * pulse + 0.18 * open);
      }
      let r = rig(
        root,
        pose,
        key === "s11"
          ? { idle: 108, walk: 96, attack: 120, hurt: 48 }
          : fixed
            ? { idle: 72, attack: 84 }
            : { idle: 88, walk: 80, attack: 96, hurt: 40 },
        cfg.scale
      );
      return r;
    };
  }
}
