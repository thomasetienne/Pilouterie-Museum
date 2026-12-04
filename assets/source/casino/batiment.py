# Bâtiment du Casino du Temps : remplace la rangée d'entrepôts « logistics » de beach.glb,
# même emprise (27,75 × 8,68 × 6,34 m), façade de briques, baies murées
# sauf la baie centrale qui reçoit le rideau animé du casino.
# Origine : centre de la façade, au sol. Avant vers -Y (Blender) = +Z dans le jeu.
# Usage : blender -b -P batiment.py -- <glb_sortie> <image_apercu>
import math
import sys

import bpy

argv = sys.argv[sys.argv.index("--") + 1:]
SORTIE, APERCU = argv[0], argv[1]

LARGEUR, PROFONDEUR, HAUTEUR = 27.75, 8.68, 6.34
EP = 0.35  # épaisseur des murs
BAIES = [-8.9, -3.82, 1.2, 6.33, 11.42]  # centres des baies d'origine, relatifs au centre de la façade
OUVERTE = 2
BAIE_L, BAIE_H = 3.6, 3.7

COULEURS = {
    "brique": (0.64, 0.33, 0.24), "brique_sombre": (0.5, 0.25, 0.18), "pierre": (0.9, 0.86, 0.76),
    "rideau": (0.62, 0.64, 0.66), "rideau_sombre": (0.45, 0.47, 0.5), "vert": (0.09, 0.176, 0.157),
    "creme": (0.957, 0.945, 0.918), "turquoise": (0.373, 0.878, 0.769), "or": (1.0, 0.827, 0.4),
    "sol": (0.2, 0.38, 0.32), "plafond": (0.86, 0.8, 0.68),
}


def lineaire(c):
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)


_mats = {}


def mat(nom, emission=0.0, rugosite=0.8):
    cle = (nom, emission)
    if cle not in _mats:
        m = bpy.data.materials.new(f"casino_{nom}{'_neon' if emission else ''}")
        m.use_nodes = True
        p = m.node_tree.nodes["Principled BSDF"]
        couleur = lineaire(COULEURS[nom]) + (1.0,)
        p.inputs["Base Color"].default_value = couleur
        p.inputs["Roughness"].default_value = rugosite
        if emission:
            p.inputs["Emission Color"].default_value = couleur
            p.inputs["Emission Strength"].default_value = emission
        _mats[cle] = m
    return _mats[cle]


def boite(taille, centre, materiau, biseau=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=centre)
    o = bpy.context.object
    o.scale = taille
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(materiau)
    if biseau:
        m = o.modifiers.new("biseau", "BEVEL")
        m.width = biseau
        m.segments = 1
    return o


bpy.ops.wm.read_factory_settings(use_empty=True)
demi = LARGEUR / 2

# Façade : trumeaux entre les baies, linteau continu au-dessus.
bords = [-demi] + [x for b in BAIES for x in (b - BAIE_L / 2, b + BAIE_L / 2)] + [demi]
for i in range(0, len(bords), 2):
    x0, x1 = bords[i], bords[i + 1]
    if x1 - x0 > 0.01:
        boite((x1 - x0, EP, BAIE_H), ((x0 + x1) / 2, EP / 2, BAIE_H / 2), mat("brique"))
boite((LARGEUR, EP, HAUTEUR - BAIE_H), (0, EP / 2, BAIE_H + (HAUTEUR - BAIE_H) / 2), mat("brique"))
# Murs latéraux, mur du fond, toit.
for cote in (-1, 1):
    boite((EP, PROFONDEUR, HAUTEUR), (cote * (demi - EP / 2), PROFONDEUR / 2, HAUTEUR / 2), mat("brique"))
boite((LARGEUR, EP, HAUTEUR), (0, PROFONDEUR - EP / 2, HAUTEUR / 2), mat("brique"))
boite((LARGEUR, PROFONDEUR, 0.25), (0, PROFONDEUR / 2, HAUTEUR - 0.125), mat("brique_sombre"))

# Pierre de taille : soubassement, bandeau, corniche, pilastres art déco entre les baies.
boite((LARGEUR + 0.1, 0.12, 0.3), (0, -0.06, 0.15), mat("pierre"))
boite((LARGEUR + 0.1, 0.16, 0.22), (0, -0.08, BAIE_H + 0.35), mat("pierre"), 0.02)
boite((LARGEUR + 0.5, 0.45, 0.35), (0, 0.1, HAUTEUR - 0.05), mat("pierre"), 0.03)
for x in [-demi + 0.3] + [(a + b) / 2 for a, b in zip(BAIES, BAIES[1:])] + [demi - 0.3]:
    boite((0.55, 0.22, HAUTEUR - 0.3), (x, -0.11, (HAUTEUR - 0.3) / 2), mat("pierre"), 0.02)
    boite((0.75, 0.26, 0.3), (x, -0.13, HAUTEUR - 0.45), mat("pierre"), 0.02)

# Les baies autres que l'entrée sont murées : le seul rideau est celui,
# animé, de la salle de jeu.
for i, x in enumerate(BAIES):
    if i == OUVERTE:
        continue
    boite((BAIE_L, EP, BAIE_H), (x, EP / 2, BAIE_H / 2), mat("brique"))
    boite((BAIE_L + 0.2, 0.12, 0.16), (x, -EP / 2, 0.18), mat("pierre"))
    boite((BAIE_L + 0.2, 0.12, 0.18), (x, -EP / 2, BAIE_H - 0.08), mat("pierre"))

# Baie du casino : cadre lumineux turquoise et seuil doré.
x = BAIES[OUVERTE]
for cote in (-1, 1):
    boite((0.08, 0.1, BAIE_H), (x + cote * (BAIE_L / 2 + 0.04), -0.02, BAIE_H / 2), mat("turquoise", emission=4))
boite((BAIE_L + 0.16, 0.1, 0.08), (x, -0.02, BAIE_H + 0.04), mat("turquoise", emission=4))
boite((BAIE_L, 0.5, 0.04), (x, 0.1, 0.02), mat("or", rugosite=0.4))

# Export d'un seul maillage, origine conservée (centre de façade, au sol).
for o in bpy.context.scene.objects:
    o.select_set(True)
bpy.context.view_layer.objects.active = bpy.context.scene.objects[0]
bpy.ops.object.convert(target="MESH")
bpy.ops.object.join()
bpy.context.object.name = "casino_batiment"
bpy.ops.export_scene.gltf(filepath=SORTIE, export_format="GLB", use_selection=True, export_apply=True, export_yup=True, export_texcoords=False)
print("EXPORT", sum(len(p.vertices) - 2 for p in bpy.context.object.data.polygons), "triangles")

# Aperçu : bâtiment + meubles du casino posés dans la baie ouverte.
dossier = SORTIE.rsplit("/", 1)[0]
interieur = (BAIES[OUVERTE], 4.34)
places = {
    "roue_pied": ((-2.2, 2.6, 0), 0), "roue_disque": ((-2.2, 2.6, 2.45), 0), "table_cartes": ((0, -0.2, 0), 0),
    "croupier": ((0, 0.75, 0.93), 0), "distributeur_booster": ((2.6, 2.2, 0), -0.35),
    "comptoir_echange": ((2.8, -0.9, 0), -math.pi / 2.4), "tableau_jackpot": ((2.2, 2.88, 2.3), 0),
    "panneau_responsable": ((0, 2.88, 2.3), 0),
}
for nom, ((px, py, pz), angle) in places.items():
    bpy.ops.import_scene.gltf(filepath=f"{dossier}/{nom}.glb")
    for o in bpy.context.selected_objects:
        o.location = (interieur[0] + px, interieur[1] + py, pz)
        o.rotation_euler = (0, 0, angle)
bpy.ops.import_scene.gltf(filepath=f"{dossier}/enseigne_neon.glb")
for o in bpy.context.selected_objects:
    o.location = (BAIES[OUVERTE], -0.3, BAIE_H + 0.6)
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -0.01))
bpy.context.object.data.materials.append(mat("pierre"))
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x, scene.render.resolution_y = 1600, 800
scene.view_settings.view_transform = "Standard"
w = bpy.data.worlds.new("ciel")
w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (0.75, 0.82, 0.9, 1)
w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.9
scene.world = w
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(55), 0, math.radians(-25)))
bpy.context.object.data.energy = 3.5
bpy.ops.object.light_add(type="POINT", location=(BAIES[OUVERTE], 4.0, 2.8))
bpy.context.object.data.energy = 900
bpy.ops.object.camera_add(location=(6, -22, 6.5), rotation=(math.radians(78), 0, math.radians(8)))
scene.camera = bpy.context.object
scene.camera.data.lens = 26
scene.render.filepath = APERCU
bpy.ops.render.render(write_still=True)
print("APERCU", APERCU)
