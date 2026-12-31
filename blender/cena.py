# uso: python cena.py <quadro.glb> <saida.exr> <largura> <amostras> <foco> <fstop>
import bpy, sys, json, math, time, random
from mathutils import Matrix, Vector
glb, out, larg, am, foco, fst = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6])
J = json.load(open(glb.replace('.glb', '.json'))); t0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=glb); sc = bpy.context.scene
C = Matrix.Rotation(math.pi / 2, 4, 'X'); lin = lambda h: [((int(h[i:i+2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i+2], 16) > 10 else int(h[i:i+2], 16) / 3294 for i in (0, 2, 4)]
# câmera igual à do filme
cd = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cd); sc.collection.objects.link(co); sc.camera = co
m = J['cam']; co.matrix_world = C @ Matrix([[m[c * 4 + r] for c in range(4)] for r in range(4)])
cd.sensor_fit = 'VERTICAL'; cd.angle = math.radians(J['fov']); cd.clip_end = 2000; cd.dof.use_dof = True; cd.dof.focus_distance = foco; cd.dof.aperture_fstop = fst; cd.dof.aperture_blades = 0
# luz
for i, l in enumerate(x for x in J['luz'] if x['tipo'] == 'DirectionalLight'):
    L = bpy.data.lights.new(f'sol{i}', 'SUN'); L.energy = l['i'] * (1.8 if i == 0 else 1.35); L.color = l['cor']; L.angle = math.radians(2.5 if i == 0 else 30); o = bpy.data.objects.new(L.name, L); sc.collection.objects.link(o)
    d = C.to_3x3() @ (Vector(l['alvo']) - Vector(l['p'])); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
# céu com nuvens
w = bpy.data.worlds.new('ceu'); sc.world = w; w.use_nodes = True; N, K = w.node_tree.nodes, w.node_tree.links; bg = N['Background']
tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); K.new(tc.outputs['Generated'], sx.inputs[0]); r = N.new('ShaderNodeValToRGB'); K.new(sx.outputs[2], r.inputs[0]); e = r.color_ramp.elements
for p, h in [(0, '#8a5a58'), (.0, '#ffd2a0'), (.28, '#f59aa0'), (.8, '#7a5aa8')][1:]: q = e.new(p); q.color = lin(h[1:]) + [1]
e.remove(e[-1]) if len(e) > 3 else None
mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 3); K.new(tc.outputs['Generated'], mp.inputs[0]); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.6; nz.inputs['Detail'].default_value = 9; K.new(mp.outputs[0], nz.inputs[0]); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .48; mr.inputs[2].default_value = .72; mr.inputs[4].default_value = .75; K.new(nz.outputs[0], mr.inputs[0])
mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; K.new(mr.outputs[0], mx.inputs[0]); K.new(r.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = lin('ffe0d0') + [1]; K.new(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = 1.15
# materiais: cor por vértice, pele com luz por dentro e neblina ao longe
cor = {o.active_material.name: o.data.color_attributes[0].name for o in bpy.data.objects if o.type == 'MESH' and o.active_material and len(o.data.color_attributes)}
for mt in bpy.data.materials:
    if not mt.use_nodes: continue
    n, k = mt.node_tree.nodes, mt.node_tree.links; b = next((x for x in n if x.type == 'BSDF_PRINCIPLED'), None); s = next((x for x in n if x.type == 'OUTPUT_MATERIAL'), None)
    if not b: continue
    if mt.name in cor and '_cor' in mt.name:
        a = n.new('ShaderNodeVertexColor'); a.layer_name = cor[mt.name]; base = b.inputs['Base Color'].default_value[:]; q = n.new('ShaderNodeMix'); q.data_type = 'RGBA'; q.blend_type = 'MULTIPLY'; q.inputs[0].default_value = 1; k.new(a.outputs[0], q.inputs[6]); q.inputs[7].default_value = base; k.new(q.outputs[2], b.inputs['Base Color'])
    if mt.name.startswith(('ganso', 'pato')) or 'b0' in mt.name[:0]: b.inputs['Subsurface Weight'].default_value = .15; b.inputs['Subsurface Scale'].default_value = .05
    if mt.name.startswith(('mundo', 'ganso')):
        c = n.new('ShaderNodeCameraData'); f = n.new('ShaderNodeMapRange'); f.inputs[1].default_value = J['fog']['near']; f.inputs[2].default_value = J['fog']['far']; k.new(c.outputs['View Distance'], f.inputs[0]); em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = J['fog']['cor'] + [1]; mi = n.new('ShaderNodeMixShader'); src = s.inputs[0].links[0].from_socket; k.new(f.outputs[0], mi.inputs[0]); k.new(src, mi.inputs[1]); k.new(em.outputs[0], mi.inputs[2]); k.new(mi.outputs[0], s.inputs[0])
# penugem de verdade nos filhotes (sem fios na frente dos olhos)
bpy.context.view_layer.update()
olhos = [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('pato') and o.active_material and o.active_material.name.split('.')[0].endswith('150d0a')]
for o in olhos: o.matrix_world = o.matrix_world @ Matrix.Scale(1.22, 4)
po = [(o.matrix_world.translation.copy(), max(o.dimensions)) for o in olhos]
pm = bpy.data.materials.new('penugem'); pm.use_nodes = True; n, k = pm.node_tree.nodes, pm.node_tree.links; h = n.new('ShaderNodeBsdfHairPrincipled'); h.model = 'CHIANG'; h.parametrization = 'COLOR'; h.inputs['Color'].default_value = lin('ffc93c') + [1]; h.inputs['Roughness'].default_value = .35; h.inputs['Radial Roughness'].default_value = .85; k.new(h.outputs[0], n['Material Output'].inputs[0])
np_ = 0
for i, o in enumerate(sorted((o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('pato') and o.active_material and o.active_material.name.split('.')[0].endswith('ffd23f')), key=lambda o: o.name)):
    d = o.dimensions; A = d.x * d.y + d.y * d.z + d.x * d.z; o.data.materials.append(pm); o.modifiers.new('p', 'PARTICLE_SYSTEM'); ps = o.particle_systems[0]; vg = o.vertex_groups.new(name='fio'); vg.add([v.index for v in o.data.vertices if all((o.matrix_world @ v.co - c).length > .62 * d_ for c, d_ in po)], 1, 'REPLACE'); ps.vertex_group_density = 'fio'; ps.vertex_group_length = 'fio'; ps.seed = i; s = ps.settings; s.type = 'HAIR'; s.count = max(300, int(2300 * A)); s.hair_length = .062 if A > .5 else .045; s.hair_step = 4; s.render_step = 4; s.display_step = 3
    s.child_type = 'INTERPOLATED'; s.rendered_child_count = 12; s.child_percent = 1; s.clump_factor = .35; s.roughness_1 = .012; s.roughness_1_size = .2; s.roughness_endpoint = .02; s.roughness_2 = .012; s.child_length = 1; s.child_length_threshold = .3; s.material = len(o.data.materials); s.root_radius = .22; s.tip_radius = .03; s.radius_scale = .008; np_ += s.count
# render
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = am; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 7; cy.transparent_max_bounces = 8; cy.sample_clamp_indirect = 6
sc.cycles_curves.shape = 'RIBBONS'; sc.render.resolution_x = larg; sc.render.resolution_y = larg * 16 // 9; sc.render.resolution_percentage = 100; sc.render.film_transparent = False
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'; sc.view_settings.exposure = .75; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.filepath = out
print('montagem', round(time.time() - t0, 1), 's  fios', np_, flush=True); t1 = time.time(); bpy.ops.render.render(write_still=True); print('render', round(time.time() - t1, 1), 's')
