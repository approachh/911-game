// People with a skeleton: a calm standing pose, breathing, blinking, eyes and head that follow somebody, a jaw that talks.
// Models: MakeHuman (CC0), packed by bake_people.py; the bone work comes from the first browser version (js/people.js).
const people = (() => {
  const T = THREE, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), data = PEOPLE_DATA;
  const bytes = Uint8Array.from(atob(data.bin), c => c.charCodeAt(0)).buffer;
  data.bin = null;
  const part = {}, bone = {}, pictures = {}, materials = {};
  let loading = 0;
  data.parts.forEach(p => { part[p.name] = p; });
  data.bones.forEach(([name], i) => { bone[name] = i; });

  function tex(name) {
    if (pictures[name]) return pictures[name];
    const image = new Image(), t = new T.Texture(image);
    loading++;
    image.onload = () => { t.needsUpdate = true; loading--; };
    image.onerror = () => { loading--; };
    image.src = data.files[name];
    t.anisotropy = 4;
    return pictures[name] = t;
  }
  function material(name) {
    if (materials[name]) return materials[name];
    const make = o => new T.MeshStandardMaterial({ skinning: true, metalness: 0, ...o });
    const hairy = { side: T.DoubleSide, roughness: 0.6 };
    if (name.startsWith('skin_')) return materials[name] = make({ map: tex(name), roughness: 0.58, color: 0xe2d6d0 });
    if (name.startsWith('hair_')) {
      const m = materials[name] = make({ map: tex(name), alphaTest: 0.42, color: name === 'hair_bob01' ? 0xffffff : { hair_ponytail01: 0xa08a70, hair_short03: 0x2a2624, hair_rehmanpolanski_hair_bun_brown: 0x54443c }[name] || 0x8a7564, ...hairy });
      if (name === 'hair_bob01') m.onBeforeCompile = s => {   // hers has gone grey: the picture is brown
        s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) * vec3(2.75, 2.7, 2.6);');
      };
      return m;
    }
    if (name === 'brow') return materials[name] = make({ map: tex('brow2'), alphaTest: 0.3, color: 0x6a584c, ...hairy });
    if (name === 'lash') return materials[name] = make({ map: tex(name), alphaTest: 0.35, color: 0x222222, ...hairy });
    if (name === 'eyes') return materials[name] = make({ map: tex(name), roughness: 0.1 });
    if (name.startsWith('shoes')) return materials[name] = make({ map: tex(name), roughness: 0.4, color: 0x7a6e62 });
    if (name.startsWith('uniform_')) return materials[name] = make({ map: tex(name), normalMap: tex(name === 'uniform_park' ? 'uniform_park_n' : 'uniform_f_n'), roughness: 0.8, side: T.DoubleSide });
    return materials[name] = make({ map: tex(name), ...(data.files[name + '_n'] ? { normalMap: tex(name + '_n') } : { color: 0xcfc6bb }), roughness: 0.88, side: T.DoubleSide });
  }
  function shape(name) {
    const p = part[name], g = new T.BufferGeometry(), read = (type, at) => new type(bytes, at[0], at[1]);
    const packed = read(Uint16Array, p.p), points = new Float32Array(packed.length);
    for (let i = 0; i < packed.length; i++) points[i] = p.lo[i % 3] + packed[i] / 65535 * (p.hi[i % 3] - p.lo[i % 3]);
    g.setAttribute('position', new T.BufferAttribute(points, 3));
    g.setAttribute('normal', new T.BufferAttribute(read(Int8Array, p.n), 3, true));
    g.setAttribute('uv', new T.BufferAttribute(read(Uint16Array, p.u), 2, true));
    g.setAttribute('skinIndex', new T.BufferAttribute(read(Uint8Array, p.j), 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(read(Uint8Array, p.w), 4, true));
    g.setIndex(new T.BufferAttribute(read(Uint16Array, p.i), 1));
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
      const c = data.chars[kind], joints = c.joints.map(j => V(...j));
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
        const m = new T.SkinnedMesh(shape(name), material(look));
        m.bind(skeleton, new T.Matrix4());
        m.frustumCulled = false;                           // its box does not follow the bones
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
    get height() { return this.joints[bone.head].y + 0.06; }      // of the eyes, about
    bone(name) { return this.bones[bone[name]]; }
    turn(name, x, y, z) { this.bone(name).quaternion.setFromEuler(new T.Euler(x, y, z, 'YXZ')); }
    aimBone(name, d0, p0, d1, p1) {
      const b = this.bone(name), up = new T.Quaternion();
      b.parent.getWorldQuaternion(up);
      b.quaternion.copy(up.invert().multiply(facing(d1, p1).multiply(facing(d0, p0).invert())));
      b.updateMatrixWorld(true);
    }
    // Arm of side S: hand at a point, elbow towards pole; everything as the person sees it.
    arm(S, hand, pole, along, across) {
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
      for (const f of ['in', 'mi']) for (const k of [1, 2]) this.bone(f + k + S).quaternion.setFromAxisAngle(axis, s * this.curl * (k === 1 ? 1.35 : 1.85));
    }
    curl = 0.4;
    // Or 'held': one hand holds the robe shut; 'counter': both hands on a counter; 'mug': a mug in the right hand.
    // Sitting ones (after sit()): 'type', 'phone', 'doze'.
    pose = 'calm';
    drop = 0;                                                // how much lower than standing
    watch = null;                                            // what they look at, as they see it, while the officer is not near
    asleep = 0;
    twist = 0;                                               // sitting, round to somebody at their side
    sit(seat) { this.sits = true; this.drop = this.group.position.y = seat + 0.085 - this.joints[bone.thighL].y; }
    // The belt of a uniform with what hangs on it, fitted round whatever they wear.
    equip(cloth) {
      const g = part[cloth], packed = new Uint16Array(bytes, g.p[0], g.p[1]), hip = this.joints[bone.pelvis], y0 = hip.y + 0.035;
      let wide = 0, front = -9, back = 9;
      for (let i = 0; i < packed.length; i += 3) {
        const [x, y, z] = [0, 1, 2].map(k => g.lo[k] + packed[i + k] / 65535 * (g.hi[k] - g.lo[k]));
        if (Math.abs(y - y0) < 0.025 && Math.abs(x) < 0.3) { wide = Math.max(wide, Math.abs(x)); front = Math.max(front, z); back = Math.min(back, z); }
      }
      const black = new T.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.5 }), metal = new T.MeshStandardMaterial({ color: 0x9a9da2, roughness: 0.35, metalness: 0.7 });
      const belt = new T.Group(), a = wide + 0.008, b = (front - back) / 2 + 0.008;
      const put = (geometry, m, turn, up = 0, out = 0) => { const o = new T.Mesh(geometry, m); o.position.set(Math.sin(turn) * (a + out), up, Math.cos(turn) * (b + out)); o.rotation.y = turn; o.castShadow = o.receiveShadow = true; belt.add(o); return o; };
      const round = put(new T.CylinderGeometry(1, 1, 0.05, 40, 1, true), black, 0);
      round.position.set(0, 0, 0);
      round.scale.set(a, 1, b);
      black.side = T.DoubleSide;
      put(new T.BoxGeometry(0.052, 0.04, 0.01), metal, 0, 0, 0.003);
      put(new T.BoxGeometry(0.06, 0.17, 0.036), black, -Math.PI / 2, -0.075, 0.012);                       // holster, right hip
      put(new T.BoxGeometry(0.03, 0.09, 0.03), black, -Math.PI / 2, 0.04, 0.014).rotation.x = 0.15;
      put(new T.BoxGeometry(0.055, 0.12, 0.034), black, Math.PI / 2, 0.012, 0.012);                       // radio, left hip
      put(new T.CylinderGeometry(0.005, 0.005, 0.12, 8), black, Math.PI / 2, 0.12, 0.016);
      for (const turn of [0.75, 1.05, -0.8]) put(new T.BoxGeometry(0.045, 0.07, 0.028), black, turn, 0, 0.008);
      belt.position.set(0, y0 - hip.y, (front + back) / 2 - hip.z);
      this.bone('pelvis').add(belt);
    }
    update(dt, eye) {
      if (!this.group.visible) return;
      this.time += dt;
      this.breath += dt * 1.5;
      this.blink -= dt;
      if (this.blink < 0) this.blink = 1.5 + Math.random() * 4;
      this.group.updateMatrixWorld(true);
      const to = this.group.worldToLocal(eye.clone()).sub(V(0, this.height, 0.05)), dozing = this.pose === 'doze' && !this.talking && !this.called;
      if (this.watch && !this.called && (to.length() > 2.3 || to.z < 0.2)) to.copy(this.watch).add(V(Math.sin(this.time * 0.37) * 0.12, Math.sin(this.time * 0.23) * 0.05, 0));
      if (dozing) to.set(0.25, -1.1, 0.8);
      this.asleep += ((dozing ? 1 : 0) - this.asleep) * Math.min(1, dt * 3);
      const yaw = Math.max(-0.9, Math.min(0.9, Math.atan2(to.x, to.z))), pitch = -Math.atan2(to.y, Math.hypot(to.x, to.z));
      const far = this.sits && this.called ? Math.max(-0.95, Math.min(0.95, Math.atan2(to.x, to.z) - yaw)) : 0;
      this.twist += (far - this.twist) * Math.min(1, dt * 4);
      this.yaw += (yaw - this.yaw) * Math.min(1, dt * 5);
      this.pitch += (pitch - this.pitch) * Math.min(1, dt * 5);
      const onPhone = this.pose === 'phone' && !this.called && Math.sin(this.time * 0.31) > 0.35;      // now and then a few words
      const t = this.time, nod = this.talking ? Math.sin(t * 2.3) * 0.035 + Math.sin(t * 5.1) * 0.015 : 0;
      const mouth = this.talking || onPhone ? Math.max(0, Math.sin(t * 15) * 0.6 + Math.sin(t * 9.3) * 0.5) : 0;
      this.jaw += (mouth - this.jaw) * Math.min(1, dt * 22);
      this.turn('pelvis', 0, 0, Math.sin(t * 0.5) * 0.008);
      this.turn('spine', 0.04, this.yaw * 0.12 + this.twist * 0.5, Math.sin(t * 0.5) * -0.006);
      this.turn('chest', Math.sin(this.breath) * 0.014 + 0.02, this.yaw * 0.12 + this.twist * 0.5, 0);
      this.turn('neck', this.pitch * 0.35 + nod, this.yaw * 0.3, 0);
      this.turn('head', this.pitch * 0.55 + nod, this.yaw * 0.4, this.talking ? Math.sin(t * 1.7) * 0.03 : 0);
      this.turn('jaw', this.jaw * 0.17, 0, 0);
      for (const S of 'LR') {
        this.turn('eye' + S, (pitch - this.pitch) * 0.5, (yaw - this.yaw) * 0.5 + Math.sin(t * 0.9) * 0.03, 0);
        this.turn('lid' + S, this.blink < 0.13 ? 0.6 : 0.05 + this.asleep * 0.55, 0, 0);
      }
      this.group.updateMatrixWorld(true);
      if (this.sits) for (const S of 'LR') {
        const s = S === 'L' ? 1 : -1, q = this.group.quaternion, w = (x, y, z) => V(x, y, z).applyQuaternion(q), j = n => this.joints[bone[n + S]];
        this.aimBone('thigh' + S, j('shin').clone().sub(j('thigh')), V(0, 0, 1), w(s * 0.13, -0.06, 1), w(0, 1, 0.06));
        this.aimBone('shin' + S, j('foot').clone().sub(j('shin')), V(0, 0, 1), w(s * 0.02, -1, S === 'L' ? 0.12 : -0.1), w(0, 0, 1));
      }
      for (const S of 'LR') {
        const s = S === 'L' ? 1 : -1, y = this.joints[bone['uarm' + S]].y, desk = 0.83 - this.drop, tap = this.pose === 'type' && !this.called && Math.sin(t * 0.8) > -0.5 ? Math.sin(t * (S === 'L' ? 13 : 11.3)) * 0.008 : 0;
        if (this.pose === 'type') { this.arm(S, V(s * 0.12 + Math.sin(t * 1.9 + s) * 0.02, desk + tap, 0.4), V(s * 0.7, -1, -0.3), V(s * -0.12, -0.12, 1), V(-s, 0, 0.1)); continue; }
        if (this.pose === 'phone' && S === 'L') { this.arm(S, V(0.135, this.height - 0.15, 0.1), V(0.7, -1, 0.1), V(-0.12, 1, -0.35), V(-0.25, 0.3, 1)); continue; }
        if (this.pose === 'phone') { this.arm(S, V(-0.2, desk, 0.4), V(-0.8, -1, -0.3), V(0.3, -0.1, 1), V(1, 0, -0.2)); continue; }
        if (this.pose === 'doze') { this.arm(S, V(s * 0.1, this.joints[bone.thighL].y + 0.14, 0.24), V(s, -0.3, -0.5), V(s * -0.8, -0.2, 0.7), V(s * -0.5, 0.2, -0.6)); continue; }
        if (this.pose === 'counter') { this.arm(S, V(s * 0.2, 1.165, 0.36), V(s * 0.8, -0.8, -0.4), V(s * -0.45, -0.12, 1), V(-s, 0, -0.3)); continue; }
        if (this.pose === 'mug' && S === 'R') { this.arm(S, V(-0.13, y - 0.19 + Math.sin(this.breath) * 0.004, 0.27), V(-0.7, -1, -0.1), V(0.75, 0.05, 0.65), V(0, 1, 0)); continue; }
        if (this.pose === 'held' && S === 'R') this.arm(S, V(0.02, y - 0.13 + Math.sin(this.breath) * 0.004, 0.2), V(-0.8, -0.9, 0.1), V(1, 0.35, 0.1), V(0, 1, 0.1));
        else this.arm(S, V(s * 0.27, y - 0.5, 0.07), V(s * 0.4, 0, -1), V(s * -0.06, -1, 0.2), V(s * -0.12, 0.05, 1));
      }
    }
  }
  return { make: (kind, scene) => new Figure(kind, scene), get loaded() { return !loading; } };
})();
