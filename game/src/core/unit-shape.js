/**
 * Hình dạng dữ liệu chung cho quái (MonU), quân (DefU) và đạn (ShellU).
 *
 * Trình duyệt chỉ chạy nhanh khi mọi đối tượng đi qua một đoạn mã có cùng danh sách thuộc tính, tạo theo cùng thứ tự.
 * Trước đây mỗi con được gắn thêm thuộc tính rải rác lúc đang đánh, một trận lớn có tới 68 hình dạng khác nhau,
 * nên mỗi lần đọc x, z, hp đều phải tra bảng và cấp phát thêm bộ nhớ. Cho mọi con sinh ra với đủ thuộc tính ngay từ đầu
 * thì bước mô phỏng nhanh gần gấp đôi, luật chơi và kết quả tính không đổi.
 *
 * Quy ước:
 *  - void 0 nghĩa là "chưa có", giống hệt khi thuộc tính không tồn tại (mã dùng ?? hoặc === void 0 vẫn đúng).
 *  - NaN dùng cho số thực đổi liên tục; mọi chỗ đọc chúng chỉ so sánh lớn nhỏ hoặc viết "|| 0" nên cũng như chưa có.
 *  - Thêm thuộc tính mới cho quái, quân, đạn thì ghi tên vào đây. Quên thì game vẫn đúng, chỉ chậm hơn.
 *  - Không dùng delete trên quái, quân, đạn: đối tượng sẽ rơi về dạng tra bảng. Gán void 0 thay vào đó.
 * Thuộc bundle game: không có import/export; mọi file dùng chung một phạm vi (scope) theo thứ tự trong src/manifest.json.
 */
class MonU {
  constructor() {
    /* đọc nhiều nhất trong mỗi bước: đặt đầu tiên, theo đúng thứ tự này, để nằm sát nhau trong bộ nhớ */
    this.x = NaN; this.z = NaN; this.r = NaN; this.hp = NaN;
    this.type = void 0; this.id = 0; this.alt = NaN; this.under = void 0;
    this.leap = void 0; this.hc = void 0; this.yaw = NaN; this.tb = 0;
    this.cls = 0; this.cg = void 0; this.atk = NaN; this.stunU = NaN;
    this.attacking = void 0; this.tu = void 0; this.vx = NaN; this.vz = NaN;
    this.speed = NaN; this.mult = NaN; this.think = NaN; this.cd = NaN;
    this.burnT = NaN; this.rad = void 0; this.squeeze = NaN; this.den = void 0;
    this.campSleep = void 0; this.code = 0; this.hi = void 0; this.seen = void 0;
    this.anim = NaN; this.qx = NaN; this.qz = NaN; this.qw = NaN;
    this.qn = NaN; this.qh = NaN; this.lnT = NaN; this.lnU = void 0;
    this.lnV = void 0; this.skF = void 0; this.skT = NaN; this.skX = NaN;
    this.skZ = NaN; this.stuckT = NaN; this.max = NaN; this.dmg = NaN;
    this.leapCd = NaN; this.jit = NaN; this.ja = NaN; this.sway = NaN;
    this.lastHit = NaN; this.key = NaN; this.ord = void 0; this.own = void 0;
    this.cmd = void 0;
    /* phần còn lại */
    this.brood = this.swv = 0;
    this.v = this.guardT = this.underT = this.gap = this.wpAt = this.vulnK = this.vulnT = NaN;
    this.final = this.tier = this.last = this.known = this.see = this.auraT = this.cast = this.sk = void 0;
    this.dmg0 = this.auraEnd = this.shield = this.shieldMax = this.sw = this.cohort = this.sqd = this.wpOk = void 0;
    this.radius = this.count = this.intentAt = this.intent = this.flankN = this.tok = this.wx = this.wz = void 0;
    this.stk = this.sx = this.sz = this.fz = this.campW = this.csP = this.csT = this.path = void 0;
    this.gk = this.campHunt = this.campLead = this.forceT = this.reflect = this.life = this.focus = this.campLeadDone = void 0;
    this.side = this.sideT = this.cells = this.cgT = this.cgQ = this.bornT = this.dig = this.digT = void 0;
    this.digL = this.digS = this.owner = this.left = this.slowK = this.fails = this.shot = this.aim_ = void 0;
    this.tpos = this.legs = this.sac = this.launcher = this.core = this.resist = this.ttStunU = this.ttSlowU = void 0;
    this.ttSlowK = this.ttSh = this.ttShT = this.ttShN = this.ttNoHealU = this.ttNoShieldU = this.t6Sh = this.t6ShT = void 0;
    this.shieldT = this.prMute = this.hold = this.landed = this.gone = this.w = void 0;
    this.gdU = this.loneT = this.nap = NaN;
    /* đạn chống tăng đang bay tới: tổng sát thương và hạn (units/branch-ai.js) */
    this.aiD = 0; this.aiU = NaN;
    /* tường (units/walls.js): đoạn đang phá, tới lúc nào; đoạn vừa vướng, lúc nào; nhịp bụi khi Boss húc */
    this.wb = this.wh = void 0; this.wbU = this.whU = this.rmT = NaN;
    /* chỗ đứng của người bắn phát cuối, sát thương phát đó (units/giao-tranh-sim.js) */
    this.kx = this.kz = this.kd = NaN;
    this.rdE = void 0; this.rdS = 0; this.rdT = this.rdX = this.rdZ = this.rdB = this.rdC = this.jamU = NaN;
  }
}
class DefU {
  constructor() {
    /* đọc nhiều nhất trong mỗi bước: đặt đầu tiên, theo đúng thứ tự này, để nằm sát nhau trong bộ nhớ */
    this.x = NaN; this.z = NaN; this.r = NaN; this.hp = NaN;
    this.type = void 0; this.id = 0; this.state = void 0; this.yaw = NaN;
    this.aim = NaN; this.slot = void 0; this.field = void 0; this.target = void 0;
    this.post = void 0; this.alt = NaN; this.hx = void 0; this.hz = void 0;
    this.squeeze = NaN; this.thru = NaN; this.ghost = NaN; this.cls = 0;
    this.stuck = NaN; this.lx = NaN; this.lz = NaN; this.cd = NaN;
    this.think = NaN; this.fire = NaN; this.anim = NaN; this.walking = NaN;
    this.qx = NaN; this.qz = NaN; this.qw = NaN; this.qa = NaN;
    this.qn = NaN; this.qh = NaN; this.max = NaN; this.code = 0;
    this.burnT = NaN; this.rad = void 0; this.jamT = void 0; this.stun = void 0;
    this.slowT = void 0; this.slowK = void 0; this.rust = void 0; this.atkT = void 0;
    this.disarm = void 0; this.immune = void 0; this.shredT = void 0; this.corr = void 0;
    this.corrT = void 0; this.lift = void 0; this.pull = void 0; this.hit = NaN;
    this.setup = 0; this.salvo = 0; this.salvoT = NaN; this.spray = NaN;
    this.cd2 = NaN; this.ammo = void 0;
    /* phần còn lại */
    this.tx = this.tz = NaN;
    this.home = this.mj = this.born = this.heat = this.dm = this.atO = this.ad = this.adD = void 0;
    this.xe = void 0; /* xe viện trợ (core/xe-cho.js) */
    this.mine = this.job = this.wk = this.marchT = this.march = this.chase = this.salvoAmmo = this.t6h0 = void 0;
    this.tt = this.spdK = this.t6 = this.sightK = this.t6L_h = this.t6L_c = this.xrTime = this.acY = void 0;
    this.acYT = this.acPost = this.acBank = this.t6L_f = this.sk0 = this.rep = this.team = this.at = void 0;
    this.nav = this.pr = this.inf = this.board = this.rally = this.source = this.castId = this.rainProtU = void 0;
    this.rainSpdU = this.acDest = this.ac = this.foc = this.ct = this.safeT = this.campStart = this.no = void 0;
    this.rescue = this.untarget = this.fT = this.faDot = this.backT = this.liftDmg = this.userT = this.chaseT = void 0;
    this.ttPlT = this.fac = this.hunt = this.exit = this.floor = this.yard = void 0;
    this.skS = void 0; this.skB = NaN; this.skT = NaN;
    /* lệnh RTS (command/orders.js): số lệnh, hẹn giờ, đứng yên, ngừng bắn, hệ số tốc độ và độ lệch khi đi theo đội hình */
    this.rt = 0; this.rtT = this.rtL = this.rtU = NaN; this.still = this.mute = this.rtK = this.rtB = this.rtA = void 0;
    /* tổ đội, cấp (command/squads.js): số tổ, điểm, cấp 0–4, giây giao chiến trong đợt, lần giao chiến cuối, lúc lên cấp */
    this.sq = this.xp = this.lv = this.fg = 0; this.fgT = this.lvT = NaN;
    /* trí tuệ binh chủng (units/branch-ai.js): đang rút, việc bỏ dở, tắt tự rút, thế chắn, chỗ gốc và lúc tự xê dịch */
    this.fall = this.brace = 0; this.brT = this.fbU = this.abT = void 0; this.fb = this.nf = this.bk = this.ab = void 0;
    /* lô cốt (units/bunker.js): đang ở trong lô cốt nào, đang đi tới lô cốt nào, số lần đã thử lại */
    this.lc = this.lcGo = this.lcN = 0;
    /* giao tranh áp sát (units/giao-tranh-sim.js): đang vung còn bao lâu, đòn kế, lúc bắt đầu vung, quái bị đánh; xung phong tới lúc nào, hồi lúc nào; bước lên theo lượt tới lúc nào */
    this.mlT = 0; this.mlU = this.mlA = this.xpU = this.xpC = this.gtU = NaN; this.mlM = null;
    this.gunT = 0; /* Thợ Sửa: giây tới lần tìm mục tiêu kế (healGun) */
    this.coK = 1; /* cờ lệnh của sĩ quan (units/si-quan.js) */
    this.rainK = this.rainHp = NaN; /* quân Mưa Thép (app/commanders.js): hệ số máu và sát thương, máu lúc còn được che */
    this.san = this.sanG = 0; this.sanB = void 0; /* tổ SM: lệnh Săn chỉ huy (units/sm-team.js) */
    this.pl = 0; /* chủ quân khi chơi chung (core/dong-doi.js) */
  }
}
class ShellU {
  constructor() {
    /* đọc nhiều nhất trong mỗi bước: đặt đầu tiên, theo đúng thứ tự này, để nằm sát nhau trong bộ nhớ */
    this.t = NaN; this.T = NaN; this.kind = void 0; this.done = void 0;
    this.sx = NaN; this.sz = NaN; this.sy = NaN; this.tx = NaN;
    this.tz = NaN; this.qt = NaN; this.arc = NaN; this.dmg = NaN;
    this.splash = NaN; this.src = void 0;
    /* phần còn lại */
    this.lift = this.ty = this.vsBig = this.ammo = this.burn = this.burnT = this.pool = this.big = void 0;
    this.boss = this.tt = this.bomb = this.dot = this.layer = this.ghim = void 0;
  }
}
const SHELL_0 = new ShellU();
const mkMon = (o) => Object.assign(new MonU(), o);
const mkDef = (o) => Object.assign(new DefU(), o);
const mkShell = (o) => Object.assign(new ShellU(), o);
