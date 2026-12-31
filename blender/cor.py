# uso: python cor.py <entrada.exr> <saida.png> <exposicao>   (acabamento de cor, sem renderizar de novo)
import bpy, sys
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; v = s.view_settings
v.view_transform = 'Filmic'; v.look = 'High Contrast'; v.exposure = float(sys.argv[3]); s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'
bpy.data.images.load(sys.argv[1]).save_render(sys.argv[2], scene=s)
