// People with a skeleton: a calm standing pose, breathing, blinking, eyes and head that follow somebody, a jaw that talks.
// Models: MakeHuman (CC0), packed by bake_people.py; the bone work comes from the first browser version (js/people.js).
const people = (() => {
  const T = THREE, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), materials = {};
  const tex = name => assets.picture(name, { anisotropy: 4 });
  // What one person is made of, unpacked from assets/person_*.js.
  function unpack(kind) {
    const data = assets.stock('person_' + kind), part = {}, bone = {};
    if (!data) throw new Error(kind + ' has not been fetched');
    data.parts.forEach(p => { part[p.name] = p; });
    data.bones.forEach(([name], i) => { bone[name] = i; });
    return { bones: data.bones, char: data.char, bumpy: data.bumpy, part, bone, bytes: Uint8Array.from(atob(data.bin), c => c.charCodeAt(0)).buffer };
  }

  function material(name, bumpy) {
    if (materials[name]) return materials[name];
    const make = o => new T.MeshStandardMaterial({ skinning: true, metalness: 0, ...o });
    const hairy = { side: T.DoubleSide, roughness: 0.6 };
    if (name.startsWith('skin_')) return materials[name] = make({ map: tex(name), roughness: 0.58, color: 0xe2d6d0 });
    if (name.startsWith('hair_')) {
      const m = materials[name] = make({ map: tex(name), alphaTest: 0.42, color: name === 'hair_bob01' ? 0xffffff : { hair_ponytail01: 0xa08a70, hair_short03: 0x2a2624, hair_short04: 0x1c1815, hair_short01: 0xffffff, hair_rehmanpolanski_hair_bun_brown: 0x54443c }[name] || 0x8a7564, ...hairy });
      if (name === 'hair_bob01' || name === 'hair_short01') m.onBeforeCompile = s => {   // gone grey: the picture is brown
        s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) * vec3(2.75, 2.7, 2.6);');
      };
      return m;
    }
    if (name === 'brow') return materials[name] = make({ map: tex('brow2'), alphaTest: 0.3, color: 0x6a584c, ...hairy });
    if (name === 'lash') return materials[name] = make({ map: tex(name), alphaTest: 0.35, color: 0x222222, ...hairy });
    if (name === 'eyes') return materials[name] = make({ map: tex(name), roughness: 0.1 });
    if (name.startsWith('shoes')) return materials[name] = make({ map: tex(name), roughness: 0.4, color: 0x7a6e62 });
    if (name.startsWith('uniform_')) return materials[name] = make({ map: tex(name), normalMap: tex(name + '_n'), roughness: 0.8, side: T.DoubleSide });
    return materials[name] = make({ map: tex(name), ...(bumpy.includes(name) ? { normalMap: tex(name + '_n') } : { color: 0xcfc6bb }), roughness: 0.88, side: T.DoubleSide });
  }
  const ROUND = new T.Sphere(V(0, 0.9, 0.1), 1.25);          // somebody standing or sitting fits in here, whatever the pose
  function shape({ part, bytes }, name) {
    const p = part[name], g = new T.BufferGeometry(), read = (type, at) => new type(bytes, at[0], at[1]);
    const packed = read(Uint16Array, p.p), points = new Float32Array(packed.length);
    for (let i = 0; i < packed.length; i++) points[i] = p.lo[i % 3] + packed[i] / 65535 * (p.hi[i % 3] - p.lo[i % 3]);
    g.setAttribute('position', new T.BufferAttribute(points, 3));
    g.setAttribute('normal', new T.BufferAttribute(read(Int8Array, p.n), 3, true));
    g.setAttribute('uv', new T.BufferAttribute(read(Uint16Array, p.u), 2, true));
    g.setAttribute('skinIndex', new T.BufferAttribute(read(Uint8Array, p.j), 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(read(Uint8Array, p.w), 4, true));
    g.setIndex(new T.BufferAttribute(read(Uint16Array, p.i), 1));
    g.boundingSphere = ROUND.clone();
    return g;
  }

  // The turn that takes direction d (with p roughly at right angles to it) from the axes.
  function facing(d, p) {
    const y = d.clone().normalize(), z = p.clone().addScaledVector(y, -p.dot(y));
    if (z.lengthSq() < 1e-8) z.set(0.3, 0.1, 1).addScaledVector(y, -(0.3 * y.x + 0.1 * y.y + y.z));
    z.normalize();
    return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(y, z), y, z));
  }

  class Figure {
    constructor(kind, scene) {
      const data = this.data = unpack(kind), c = data.char, bone = this.index = data.bone, joints = c.joints.map(j => V(...j));
      this.joints = joints;
      this.kind = kind;
      this.group = new T.Group();
      scene.add(this.group);
      this.bones = data.bones.map(([name, parent], i) => {
        const b = new T.Bone();
        b.name = name;
        b.position.copy(joints[i]);
        if (parent >= 0) b.position.sub(joints[parent]);
        return b;
      });
      data.bones.forEach(([, parent], i) => { if (parent >= 0) this.bones[parent].add(this.bones[i]); });
      this.group.add(this.bones[0]);
      this.group.updateMatrixWorld(true);
      const skeleton = new T.Skeleton(this.bones);
      for (const [name, look] of c.parts) {
        const m = new T.SkinnedMesh(shape(data, name), material(look, data.bumpy));
        m.bind(skeleton, new T.Matrix4());
        m.castShadow = !/^(brow|lash|eyes)/.test(look);
        m.receiveShadow = true;
        this.group.add(m);
      }
      this.rest = {};
      for (const S of 'LR') {
        const j = n => joints[bone[n + S]];
        this.rest[S] = { upper: j('farm').clone().sub(j('uarm')), fore: j('hand').clone().sub(j('farm')), hand: j('mi1').clone().sub(j('hand')), across: j('in1').clone().sub(j('mi1')) };
      }
      this.breath = Math.random() * 6;
      this.blink = 2;
      this.yaw = this.pitch = this.jaw = 0;
      this.talking = false;
      this.time = 0;
    }
    get height() { return this.joints[this.index.head].y + 0.06; }      // of the eyes, about
    bone(name) { return this.bones[this.index[name]]; }
    turn(name, x, y, z) { this.bone(name).quaternion.setFromEuler(new T.Euler(x, y, z, 'YXZ')); }
    aimBone(name, d0, p0, d1, p1) {
      const b = this.bone(name), up = new T.Quaternion();
      b.parent.getWorldQuaternion(up);
      b.quaternion.copy(up.invert().multiply(facing(d1, p1).multiply(facing(d0, p0).invert())));
      b.updateMatrixWorld(true);
    }
    // Arm of side S: hand at a point, elbow towards pole; everything as the person sees it.
    arm(S, hand, pole, along, across) {
      const old = this.mix4 < 1 && this.from4 && this.from4[S];                    // from the last pose into this one
      if (old) { const k = this.mix4 * this.mix4 * (3 - 2 * this.mix4); [hand, pole, along, across] = [hand, pole, along, across].map((v, i) => old[i].clone().lerp(v, k)); }
      (this.hands4 = this.hands4 || {})[S] = [hand, pole, along, across];
      const r = this.rest[S], q = this.group.quaternion, back = V(0, 0, -1);
      const goal = hand.clone().applyMatrix4(this.group.matrixWorld), from = this.bone('uarm' + S).getWorldPosition(V());
      const a = r.upper.length(), b = r.fore.length(), way = goal.sub(from), far = Math.max(0.08, Math.min(a + b - 0.004, way.length()));
      way.normalize();
      const cos = (a * a + far * far - b * b) / (2 * a * far), side = pole.clone().applyQuaternion(q);
      side.addScaledVector(way, -side.dot(way)).normalize();
      const upper = way.clone().multiplyScalar(cos * a).addScaledVector(side, Math.sqrt(Math.max(0, 1 - cos * cos)) * a);
      const fore = way.clone().multiplyScalar(far).sub(upper);
      this.aimBone('uarm' + S, r.upper, back, upper, side);
      this.aimBone('farm' + S, r.fore, back, fore, side);
      this.aimBone('hand' + S, r.hand, r.across, along.clone().applyQuaternion(q), across.clone().applyQuaternion(q));
      const s = S === 'L' ? -1 : 1, axis = r.across.clone().normalize();
      for (const f of ['in', 'mi']) for (const k of [1, 2]) this.bone(f + k + S).quaternion.setFromAxisAngle(axis, s * (S === 'R' && this.pose === 'torch' ? 1.02 : this.curl) * (k === 1 ? 1.35 : 1.85));
    }
    curl = 0.4;
    // Or 'held': one hand holds the robe shut; 'counter': both hands on a counter; 'mug': a mug in the right hand.
    // 'torch': a flashlight in the right hand (officer.js), the arm half down, the light where they look. Sitting ones (after sit()): 'type', 'phone', 'doze'.
    // 'radio': the left hand at the microphone on the shoulder, now and then a few words.
    pose = 'calm';
    counter = 1.165;                                         // how high the counter is
    drop = 0;                                                // how much lower than standing
    watch = null;                                            // what they look at, as they see it, while the officer is not near
    asleep = 0;
    twist = 0;                                               // sitting, round to somebody at their side
    rise = 0;                                                // sitting: 0, up to 1 when they have got up
    lean = 0;                                                // bent forward, in radians
    sway = 0;                                                // standing: the weight on the right leg (-1) or the left one (1)
    lean4 = 1;
    shift = 3;
    // Walking comes out of the movement of `group`: whoever moves them only moves them (officers.walk). stride: 0 standing, 1 walking;
    // phase: where in the double step, 0 when the left foot comes down, 0.5 the right one. onStep: called when a foot comes down.
    stride = 0;
    phase = 0;
    speed = 0;                                               // metres a second
    onStep = null;
    // The feet are planted in the world. A foot on the ground does not move, whatever the body does; it is lifted when the step is over
    // or, in standing, when it is no longer under the hip (after a stop, after a turn).
    gait(dt) {
      const p = this.group.position, yaw = this.group.rotation.y, was = this.was || (this.was = p.clone()), dx = p.x - was.x, dz = p.z - was.z, gone = Math.hypot(dx, dz);
      const place4 = (S, side, ahead, dir = yaw) => V(p.x + side * Math.cos(yaw) + ahead * Math.sin(dir), 0, p.z - side * Math.sin(yaw) + ahead * Math.cos(dir));
      const wide = S => this.joints[this.index['foot' + S]].x, back = this.joints[this.index.footL].z;
      if (!this.feet || gone > 0.5) {                        // here for the first time, or put somewhere else
        this.feet = {};
        for (const S of 'LR') this.feet[S] = { at: place4(S, wide(S), back), yaw, u: 1, tilt: 0, lift: 0, from: V(), turned: yaw, held: 0 };
        this.speed = this.stride = 0;
      }
      was.copy(p);
      if (dt <= 0) return;
      this.speed += (Math.min(3, gone > 0.5 ? 0 : gone / dt) - this.speed) * Math.min(1, dt * 12);
      const v = this.speed, going = v > 0.14, long = 0.42 + 0.62 * v, dir = gone > 1e-5 && going ? Math.atan2(dx, dz) : yaw;
      if (going && !this.going) {                            // the first step is the left foot's, whatever the feet did while standing
        this.phase = 0.6;
        for (const S of 'LR') this.feet[S].held = 0;
      }
      this.going = going;
      this.phase += (gone > 0.5 ? 0 : gone) / long;
      this.stride += (Math.min(1, v / 0.7) - this.stride) * Math.min(1, dt * 5);
      for (const S of 'LR') {
        const foot = this.feet[S], other = this.feet[S === 'L' ? 'R' : 'L'], f = (this.phase + (S === 'L' ? 0 : 0.5)) % 1, s = S === 'L' ? 1 : -1;
        if (f < 0.6) foot.held = 0;
        const under = place4(S, wide(S), back), off = foot.at.distanceTo(under), bent = Math.abs(Math.atan2(Math.sin(yaw - foot.yaw), Math.cos(yaw - foot.yaw)));
        if (foot.u >= 1 && (going ? f >= 0.6 && !foot.held || off > 0.5 * long + 0.06 : other.u >= 1 && (off > 0.05 || bent > 0.3))) { foot.u = 0; foot.held = 1; foot.from.copy(foot.at); foot.turned = foot.yaw; foot.first = foot.tilt; foot.high = going ? 0.05 : 0.025 + Math.min(0.02, off * 0.1); }
        if (foot.u < 1) {
          foot.u = Math.min(1, foot.u + dt * (going ? Math.max(1.7, v / (0.4 * long)) : 2.5));
          const u = foot.u, k = u * u * (3 - 2 * u), goal = going ? place4(S, s * 0.095, back + long * (0.27 + 0.4 * (1 - u)), dir) : under;
          foot.at.lerpVectors(foot.from, goal, k);
          foot.yaw = foot.turned + Math.atan2(Math.sin(yaw - foot.turned), Math.cos(yaw - foot.turned)) * k;
          foot.lift = foot.high * Math.sin(Math.PI * u);
          foot.tilt = foot.first * (1 - k) + (going ? -0.24 * k : 0) + (going ? 0.25 * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - u) : 0);
          if (u >= 1) { foot.lift = 0; if (this.onStep) this.onStep(going ? 1 : 0.45); }
        } else {                                             // on the ground: the toes come down, later the heel comes up
          const behind = (p.x - foot.at.x) * Math.sin(dir) + (p.z - foot.at.z) * Math.cos(dir) + back, heel = going ? 0.55 * Math.max(0, Math.min(1, (behind - 0.1) / 0.24)) : 0;
          foot.tilt += (heel - foot.tilt) * Math.min(1, dt * 14);
        }
      }
    }
    // Knees and ankles for feet that stand where gait() has put them. The hips come down as far as the longer way needs it.
    legs(dt) {
      const q = this.group.quaternion, set = {}, j = n => this.joints[this.index[n]];
      let drop = 0;
      for (const S of 'LR') {
        const foot = this.feet[S], ankle = j('foot' + S), toe = j('toe' + S), r1 = j('shin' + S).clone().sub(j('thigh' + S)), r2 = ankle.clone().sub(j('shin' + S)), c = Math.cos(foot.tilt), n = Math.sin(foot.tilt);
        const [y, z] = foot.tilt > 0 ? [toe.y - ankle.y, toe.z - ankle.z] : [-ankle.y, -0.05];      // it rolls over the ball or the heel
        const up = -y * c + z * n + y, forth = -y * n - z * c + z, at = V(foot.at.x + Math.sin(foot.yaw) * forth, this.group.position.y + ankle.y + up + foot.lift, foot.at.z + Math.cos(foot.yaw) * forth);
        const hip = this.bone('thigh' + S).getWorldPosition(V()), a = r1.length(), b = r2.length(), flat = Math.hypot(at.x - hip.x, at.z - hip.z), most = (a + b) * 0.997;
        drop = Math.max(drop, hip.y - at.y - Math.sqrt(Math.max(0.01, most * most - flat * flat)));
        set[S] = { at, r1, r2, a, b, foot };
      }
      this.sunk = (this.sunk || 0) + (drop - (this.sunk || 0)) * Math.min(1, dt * 18);
      this.sunk = Math.min(0.09, Math.max(this.sunk, drop - 0.012));       // never a squat: rather a foot that gives way
      this.bones[0].position.y -= this.sunk;
      this.bones[0].updateMatrixWorld(true);
      const ahead = V(0, 0, 1);
      for (const S of 'LR') {
        const { at, r1, r2, a, b, foot } = set[S], way = at.clone().sub(this.bone('thigh' + S).getWorldPosition(V())), far = Math.min(a + b - 0.001, way.length()), forth = V(Math.sin(foot.yaw), 0, Math.cos(foot.yaw)), knee = V(S === 'L' ? 0.12 : -0.12, 0, 1).applyQuaternion(q);
        way.normalize();
        const cos = (a * a + far * far - b * b) / (2 * a * far);
        knee.addScaledVector(way, -knee.dot(way)).normalize();
        const upper = way.clone().multiplyScalar(cos * a).addScaledVector(knee, Math.sqrt(Math.max(0, 1 - cos * cos)) * a);
        this.aimBone('thigh' + S, r1, ahead, upper, knee);
        this.aimBone('shin' + S, r2, ahead, way.multiplyScalar(far).sub(upper), forth);
        this.bone('foot' + S).quaternion.copy(this.bone('shin' + S).getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromEuler(new T.Euler(foot.tilt, foot.yaw, 0, 'YXZ'))));
      }
    }
    sit(seat) { this.sits = true; this.drop = this.group.position.y = seat + 0.085 - this.joints[this.index.thighL].y; }
    update(dt, eye) {
      if (!this.group.visible) return;
      this.time += dt;
      if (this.pose !== this.was4) { this.from4 = this.was4 && this.hands4 ? { ...this.hands4 } : null; this.mix4 = 0; this.was4 = this.pose; }
      this.mix4 = Math.min(1, this.mix4 + dt * 1.4);
      this.breath += dt * 1.5;
      this.blink -= dt;
      if ((this.shift -= dt) < 0) { this.shift = 5 + Math.random() * 8; this.lean4 = Math.random() < 0.25 ? 0 : this.sway > 0 ? -0.6 - Math.random() * 0.4 : 0.6 + Math.random() * 0.4; }
      this.sway += (this.lean4 - this.sway) * Math.min(1, dt * 1.3);
      if (!this.sits) this.gait(dt); else { this.was = null; this.stride = 0; }
      // The hips in walking: over the leg that stands, a little forward with the leg that swings; the shoulders the other way.
      const step = this.stride, turn4 = this.phase * Math.PI * 2, over = Math.cos(turn4 - 1.885) * step, twist4 = Math.cos(turn4) * step, bob = (Math.cos(turn4 * 2 - 3.77) * 0.009 - 0.012) * step;
      const sway = this.sits ? 0 : this.sway * (1 - step), hip = this.joints[0];
      if (this.blink < 0) this.blink = 1.5 + Math.random() * 4;
      this.group.updateMatrixWorld(true);
      const to = this.group.worldToLocal(eye.clone()).sub(V(0, this.height, 0.05)), dozing = this.pose === 'doze' && !this.talking && !this.called;
      if (this.watch && !this.called && (to.length() > 2.3 || to.z < 0.2)) to.copy(this.watch).add(V(Math.sin(this.time * 0.37) * 0.12, Math.sin(this.time * 0.23) * 0.05, 0));
      if (dozing) to.set(0.25, -1.1, 0.8);
      this.asleep += ((dozing ? 1 : 0) - this.asleep) * Math.min(1, dt * 3);
      const yaw = Math.max(-0.9, Math.min(0.9, Math.atan2(to.x, to.z))), pitch = -Math.atan2(to.y, Math.hypot(to.x, to.z));
      const far = this.sits && this.called ? Math.max(-0.95, Math.min(0.95, Math.atan2(to.x, to.z) - yaw)) : 0;
      this.twist += (far - this.twist) * Math.min(1, dt * 4);
      const quick = Math.min(1, dt * (this.watch && !this.called ? 2.6 : 5));
      this.yaw += (yaw - this.yaw) * quick;
      this.pitch += (pitch - this.pitch) * quick;
      const onPhone = (this.pose === 'phone' || this.pose === 'radio') && !this.called && Math.sin(this.time * 0.31) > 0.35;      // now and then a few words
      const t = this.time, nod = this.talking ? Math.sin(t * 2.3) * 0.035 + Math.sin(t * 5.1) * 0.015 : 0;
      const mouth = this.talking || onPhone ? Math.max(0, Math.sin(t * 15) * 0.6 + Math.sin(t * 9.3) * 0.5) : 0;
      this.jaw += (mouth - this.jaw) * Math.min(1, dt * 22);
      this.bones[0].position.set(hip.x + sway * 0.03 + over * 0.014, hip.y - 0.006 * Math.abs(sway) + bob, hip.z);
      this.turn('pelvis', 0.02 * step, sway * -0.03 - twist4 * 0.06, Math.sin(t * 0.5) * 0.008 + sway * 0.045 + over * 0.025);
      this.turn('spine', 0.04 + this.lean, this.yaw * 0.12 + this.twist * 0.5 + twist4 * 0.06, Math.sin(t * 0.5) * -0.006 - sway * 0.05 - over * 0.022);
      this.turn('chest', Math.sin(this.breath) * 0.014 + 0.02, this.yaw * 0.12 + this.twist * 0.5 + twist4 * 0.05, sway * -0.012 - over * 0.006);
      for (const S of 'LR') this.turn('clav' + S, 0, 0, (S === 'L' ? 1 : -1) * (0.012 + Math.sin(this.breath - 0.4) * 0.012));
      this.turn('neck', this.pitch * 0.35 + nod, this.yaw * 0.3 - twist4 * 0.05, 0);
      this.turn('head', this.pitch * 0.55 + nod, this.yaw * 0.4, (this.talking ? Math.sin(t * 1.7) * 0.03 : 0) + Math.sin(t * 0.43) * 0.018 + sway * 0.015);
      this.turn('jaw', this.jaw * 0.17, 0, 0);
      for (const S of 'LR') {
        this.turn('eye' + S, (pitch - this.pitch) * 0.5, (yaw - this.yaw) * 0.5 + Math.sin(t * 0.9) * 0.03, 0);
        this.turn('lid' + S, this.blink < 0.13 ? 0.6 : 0.05 + this.asleep * 0.55, 0, 0);
      }
      this.group.updateMatrixWorld(true);
      if (this.sits) this.feet = null; else this.legs(dt);
      if (this.sits) for (const S of 'LR') {
        const b = 1 - this.rise, s = S === 'L' ? 1 : -1, q = this.group.quaternion, w = (x, y, z) => V(x, y, z).applyQuaternion(q), j = n => this.joints[this.index[n + S]];
        this.aimBone('thigh' + S, j('shin').clone().sub(j('thigh')), V(0, 0, 1), w(s * 0.13 * b, -0.06 * b - this.rise, b), w(0, b, 0.06 * b + this.rise));
        this.aimBone('shin' + S, j('foot').clone().sub(j('shin')), V(0, 0, 1), w(s * 0.02, -1, (S === 'L' ? 0.12 : -0.1) * b), w(0, 0, 1));
      }
      for (const S of 'LR') {
        const s = S === 'L' ? 1 : -1, y = this.joints[this.index['uarm' + S]].y - (this.sits ? 0 : this.sunk || 0), desk = 0.83 - this.drop, tap = this.pose === 'type' && !this.called && Math.sin(t * 0.8) > -0.5 ? Math.sin(t * (S === 'L' ? 13 : 11.3)) * 0.008 : 0;
        if (this.pose === 'type') { this.arm(S, V(s * 0.12 + Math.sin(t * 1.9 + s) * 0.02, desk + tap, 0.4), V(s * 0.7, -1, -0.3), V(s * -0.12, -0.12, 1), V(-s, 0, 0.1)); continue; }
        if (this.pose === 'phone' && S === 'L') { this.arm(S, V(0.135, this.height - 0.15, 0.1), V(0.7, -1, 0.1), V(-0.12, 1, -0.35), V(-0.25, 0.3, 1)); continue; }
        if (this.pose === 'phone') { this.arm(S, V(-0.2, desk, 0.4), V(-0.8, -1, -0.3), V(0.3, -0.1, 1), V(1, 0, -0.2)); continue; }
        if (this.pose === 'doze') { this.arm(S, V(s * 0.1, this.joints[this.index.thighL].y + 0.14, 0.24), V(s, -0.3, -0.5), V(s * -0.8, -0.2, 0.7), V(s * -0.5, 0.2, -0.6)); continue; }
        if (this.pose === 'counter') { this.arm(S, V(s * 0.2, this.counter, 0.36), V(s * 0.8, -0.8, -0.4), V(s * -0.45, -0.12, 1), V(-s, 0, -0.3)); continue; }
        if (this.pose === 'radio' && S === 'L') { this.arm(S, V(0.18, y - 0.09 + Math.sin(this.breath) * 0.004, 0.17), V(0.8, -0.9, 0.1), V(-0.8, 0.6, 0.1), V(0.1, 1, 0.1)); continue; }
        if (this.pose === 'mug' && S === 'R') { this.arm(S, V(-0.13, y - 0.19 + Math.sin(this.breath) * 0.004, 0.27), V(-0.7, -1, -0.1), V(0.75, 0.05, 0.65), V(0, 1, 0)); continue; }
        if (this.pose === 'torch' && S === 'R') {            // the elbow at the side, half bent; the wrist follows the eyes, but nobody is dazzled
          const long = this.rest.R.upper.length() + this.rest.R.fore.length(), steady = twist4 * 0.008;
          this.low = (this.low === undefined ? 1 : this.low) + ((this.called ? 1 : 0) - (this.low === undefined ? 1 : this.low)) * Math.min(1, dt * 3);
          const down = Math.max(0.1, Math.min(1, this.pitch + 0.1 + 0.05 * Math.sin(t * 0.8))) * (1 - this.low) + 0.95 * this.low, side = this.yaw * 0.9 * (1 - this.low) + 0.05 * Math.sin(t * 0.55), light = V(Math.sin(side) * Math.cos(down), -Math.sin(down), Math.cos(side) * Math.cos(down));
          const fist = V(0.08, -1, 0.3);
          fist.addScaledVector(light, -fist.dot(light));
          this.arm(S, V(this.joints[this.index.uarmR].x - 0.11 * long, y - (0.79 - 0.05 * (1 - this.low)) * long + Math.sin(this.breath) * 0.003, (0.4 + 0.08 * (1 - this.low)) * long + steady), V(-0.35, -0.3, -1), fist, light);
          continue;
        }
        if (this.pose === 'held' && S === 'R') this.arm(S, V(0.02, y - 0.13 + Math.sin(this.breath) * 0.004, 0.2), V(-0.8, -0.9, 0.1), V(1, 0.35, 0.1), V(0, 1, 0.1));
        else this.arm(S, V(s * (0.27 - 0.02 * step), y - 0.5 + 0.03 * step, 0.07 + 0.02 * step - s * twist4 * 0.13), V(s * 0.4, 0, -1), V(s * -0.06, -1, 0.2), V(s * -0.12, 0.05, 1));
      }
    }
  }
  return {
    fetch: kind => assets.data('person_' + kind),
    make: (kind, scene) => new Figure(kind, scene),
    // Everything about them is on the graphics card now; what they were unpacked from can go.
    done(figure) { figure.data = null; assets.forget('person_' + figure.kind); }
  };
})();
