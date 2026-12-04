# Salle intérieure du Casino du Temps : coque architecturale, éclairage,
# moquette et machines à sous provisoires. Origine au centre du seuil.
# Usage : blender -b -P salle.py -- <glb_sortie> <image_apercu>
import math
import sys

import bpy

argv = sys.argv[sys.argv.index("--") + 1:]
SORTIE, APERCU = argv

LARGEUR, PROFONDEUR, HAUTEUR = 10.4, 7.6, 4.2

COULEURS = {
    "mur": (0.14, 0.34, 0.27),
    "mur_clair": (0.2, 0.46, 0.37),
    "creme": (0.96, 0.94, 0.89),
    "sol": (0.09, 0.29, 0.2),
    "sol_clair": (0.15, 0.4, 0.27),
    "bois": (0.43, 0.25, 0.12),
    "bois_clair": (0.65, 0.42, 0.2),
    "or": (1.0, 0.78, 0.31),
    "turquoise": (0.34, 0.9, 0.79),
    "violet": (0.39, 0.2, 0.58),
    "noir": (0.025, 0.055, 0.045),
}


def lineaire(c):
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)


materiaux = {}


def mat(nom, emission=0.0, metal=0.0, rugosite=0.6):
    cle = (nom, emission, metal, rugosite)
    if cle in materiaux:
        return materiaux[cle]
    material = bpy.data.materials.new(f"{nom}{'_neon' if emission else ''}")
    material.use_nodes = True
    shader = material.node_tree.nodes["Principled BSDF"]
    couleur = lineaire(COULEURS[nom]) + (1.0,)
    shader.inputs["Base Color"].default_value = couleur
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Roughness"].default_value = rugosite
    if emission:
        shader.inputs["Emission Color"].default_value = couleur
        shader.inputs["Emission Strength"].default_value = emission
    materiaux[cle] = material
    return material


def finir(obj, material, bevel=0.0):
    obj.data.materials.append(material)
    if bevel:
        mod = obj.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
    return obj


def boite(nom, taille, position, material, bevel=0.0, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=position, rotation=rotation)
    obj = bpy.context.object
    obj.name = nom
    obj.scale = taille
    bpy.ops.object.transform_apply(scale=True)
    return finir(obj, material, bevel)


def cylindre(nom, rayon, hauteur, position, material, sommets=24, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=sommets, radius=rayon, depth=hauteur, location=position, rotation=rotation)
    obj = bpy.context.object
    obj.name = nom
    return finir(obj, material)


def tore(nom, rayon, epaisseur, position, material, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=rayon, minor_radius=epaisseur, major_segments=40, minor_segments=8, location=position, rotation=rotation)
    obj = bpy.context.object
    obj.name = nom
    return finir(obj, material)


def texte(nom, chaine, position, taille, material, rotation=(math.pi / 2, 0, 0)):
    bpy.ops.object.text_add(location=position, rotation=rotation)
    obj = bpy.context.object
    obj.name = nom
    obj.data.body = chaine
    obj.data.size = taille
    obj.data.extrude = 0.008
    obj.data.align_x = "CENTER"
    obj.data.align_y = "CENTER"
    bpy.ops.object.convert(target="MESH")
    return finir(bpy.context.object, material)


def exporter():
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    for obj in bpy.context.scene.objects:
        obj.select_set(obj.type == "MESH")
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = "salle_casino"
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.export_scene.gltf(
        filepath=SORTIE,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=False,
        export_normals=True,
    )
    triangles = sum(len(poly.vertices) - 2 for poly in obj.data.polygons)
    print(f"EXPORT salle_casino {triangles} triangles")


bpy.ops.wm.read_factory_settings(use_empty=True)

# Sol, plinthe et moquette centrale.
boite("sol", (LARGEUR, PROFONDEUR, 0.08), (0, 0, 0.04), mat("bois", rugosite=0.7))
boite("moquette", (7.4, 5.4, 0.025), (0, 0.1, 0.093), mat("sol", rugosite=0.92), 0.02)
for y in (-2.6, 2.8):
    boite(f"bord_moquette_{y}", (7.6, 0.1, 0.025), (0, y, 0.1), mat("or", metal=0.45), 0.01)
for x in (-3.75, 3.75):
    boite(f"bord_moquette_{x}", (0.1, 5.5, 0.025), (x, 0.1, 0.1), mat("or", metal=0.45), 0.01)
for i in range(9):
    x = -4.7 + i * 1.175
    boite(f"plinthe_g_{i}", (0.05, PROFONDEUR, 0.18), (x, 0, 0.13), mat("or", metal=0.4), 0.01)

# Murs latéraux et mur du fond. Le devant conserve une baie de 4,4 m.
for cote in (-1, 1):
    boite(f"mur_lateral_{cote}", (0.22, PROFONDEUR, HAUTEUR), (cote * (LARGEUR / 2 - 0.11), 0, HAUTEUR / 2), mat("mur"), 0.02)
    for k in range(3):
        y = -2.4 + k * 2.4
        boite(f"panneau_lateral_{cote}_{k}", (0.035, 1.75, 2.75), (cote * (LARGEUR / 2 - 0.235), y, 2.05), mat("mur_clair", rugosite=0.72), 0.04)
boite("mur_fond", (LARGEUR, 0.22, HAUTEUR), (0, PROFONDEUR / 2 - 0.11, HAUTEUR / 2), mat("mur"), 0.02)
for cote in (-1, 1):
    boite(f"retour_facade_{cote}", (3.0, 0.22, HAUTEUR), (cote * 3.7, -PROFONDEUR / 2 + 0.11, HAUTEUR / 2), mat("mur"), 0.02)
boite("linteau_facade", (4.4, 0.24, 0.8), (0, -PROFONDEUR / 2 + 0.12, HAUTEUR - 0.4), mat("mur"), 0.02)

# Plafond à caissons et luminaires.
boite("plafond", (LARGEUR, PROFONDEUR, 0.12), (0, 0, HAUTEUR + 0.06), mat("creme", rugosite=0.75))
for x in (-3.1, 0, 3.1):
    boite(f"caisson_{x}", (0.16, PROFONDEUR - 0.5, 0.18), (x, 0, HAUTEUR - 0.04), mat("or", metal=0.45), 0.02)
for x in (-4.2, -1.55, 1.55, 4.2):
    for y in (-2.5, 0.2, 2.7):
        boite(f"lumiere_{x}_{y}", (0.08, 1.35, 0.04), (x, y, HAUTEUR - 0.13), mat("turquoise", emission=3.5))

# Corniches : la salle reste ouverte, sans poteau au centre du champ de vision.
for z in (0.42, HAUTEUR - 0.45):
    boite(f"corniche_{z}", (LARGEUR - 0.15, PROFONDEUR - 0.15, 0.1), (0, 0, z), mat("or", metal=0.35), 0.02)

# Bar de change contre le mur du fond.
boite("bar", (3.7, 0.78, 1.05), (-2.6, 2.95, 0.58), mat("bois", rugosite=0.55), 0.04)
boite("bar_plateau", (3.95, 0.92, 0.09), (-2.6, 2.95, 1.15), mat("bois_clair"), 0.03)
boite("bar_or", (4.0, 0.96, 0.035), (-2.6, 2.95, 1.205), mat("or", metal=0.55), 0.01)
for x in (-3.8, -2.6, -1.4):
    boite(f"bar_panneau_{x}", (0.85, 0.03, 0.7), (x, 2.54, 0.57), mat("mur_clair"), 0.015)

# Deux bornes de jeu provisoires, à remplacer par les modèles définitifs.
for cote in (-1, 1):
    x = cote * 3.75
    boite(f"borne_{cote}", (1.0, 0.67, 1.55), (x, 2.45, 0.8), mat("noir", rugosite=0.45), 0.06)
    boite(f"borne_ecran_{cote}", (0.72, 0.035, 0.55), (x, 2.1, 1.45), mat("violet", emission=1.1), 0.02, rotation=(-0.22, 0, 0))
    boite(f"borne_bandeau_{cote}", (0.82, 0.04, 0.1), (x, 2.095, 1.83), mat("or", metal=0.45), 0.015)
    for k in range(3):
        boite(f"borne_bouton_{cote}_{k}", (0.1, 0.035, 0.1), (x - 0.25 + k * 0.25, 2.09, 0.96), mat("turquoise", emission=2.2), 0.015)

# Signalétique intérieure.
boite("panneau_nom", (4.4, 0.16, 0.74), (0, 3.55, 3.05), mat("noir"), 0.035)
texte("nom_casino", "CASINO DU TEMPS", (0, 3.45, 3.12), 0.28, mat("turquoise", emission=2.2))
texte("annee_casino", "2046", (0, 3.44, 2.8), 0.13, mat("or", emission=1.2))
tore("lustre", 1.05, 0.045, (0, 0.15, 3.25), mat("or", metal=0.5), rotation=(math.pi / 2, 0, 0))
for i in range(12):
    angle = math.tau * i / 12
    boite(
        f"lustre_rayon_{i}", (0.035, 0.68, 0.035),
        (0.55 * math.cos(angle), 0.15 + 0.55 * math.sin(angle), 3.25),
        mat("or", metal=0.5),
        rotation=(0, 0, angle),
    )

exporter()

# Aperçu depuis la baie.
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x, scene.render.resolution_y = 1400, 900
scene.view_settings.view_transform = "Standard"
world = bpy.data.worlds.new("ciel")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.02, 0.035, 0.03, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.6
scene.world = world
bpy.ops.object.light_add(type="AREA", location=(0, -1, 3.4))
bpy.context.object.data.energy = 900
bpy.context.object.data.size = 6
bpy.ops.object.light_add(type="AREA", location=(-3, 3, 2))
bpy.context.object.data.energy = 420
bpy.context.object.data.size = 3
bpy.ops.object.camera_add(location=(0, -6.8, 2.42), rotation=(math.radians(82), 0, 0))
camera = bpy.context.object
camera.data.lens = 22
scene.camera = camera
scene.render.filepath = APERCU
bpy.ops.render.render(write_still=True)
print("APERCU", APERCU)
