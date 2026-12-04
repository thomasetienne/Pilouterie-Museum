# Modélise les meubles du Casino du Temps (Pilouterie) d'après la planche de design,
# exporte un GLB par meuble et rend un aperçu d'ensemble.
# Usage : blender -b -P casino.py -- <dossier_glb> <image_apercu> [objet]
# Le troisième argument facultatif permet de reconstruire un seul objet, sans
# réécrire les autres GLB ni lancer le rendu d'ensemble.
import math
import sys

import bpy
import bmesh

argv = sys.argv[sys.argv.index("--") + 1:]
SORTIE, APERCU = argv[0], argv[1]
CIBLE = argv[2] if len(argv) > 2 else None

COULEURS = {
    "vert": (0.090, 0.176, 0.157), "creme": (0.957, 0.945, 0.918), "turquoise": (0.373, 0.878, 0.769),
    "or": (1.0, 0.827, 0.4), "bois": (0.541, 0.353, 0.204), "bois_clair": (0.659, 0.455, 0.29),
    "feutre": (0.122, 0.42, 0.29), "sombre": (0.059, 0.114, 0.102), "brique": (0.71, 0.322, 0.231),
    "jaune": (0.914, 0.725, 0.286), "rouge": (0.847, 0.341, 0.29), "feuille": (0.353, 0.647, 0.416),
    "bleu": (0.302, 0.435, 0.71), "sarcelle": (0.184, 0.655, 0.604), "orange": (0.914, 0.541, 0.231),
    "orange_vif": (0.95, 0.3, 0.065), "orange_fonce": (0.56, 0.2, 0.075),
    "blanc": (0.93, 0.94, 0.94), "gris": (0.31, 0.35, 0.38),
}


def lineaire(c):
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)


_materiaux = {}


def materiau(nom, emission=0.0, rugosite=0.6, metal=0.0):
    cle = (nom, emission, rugosite, metal)
    if cle in _materiaux:
        return _materiaux[cle]
    m = bpy.data.materials.new(f"{nom}{'_neon' if emission else ''}")
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    couleur = lineaire(COULEURS[nom]) + (1.0,)
    p.inputs["Base Color"].default_value = couleur
    p.inputs["Roughness"].default_value = rugosite
    p.inputs["Metallic"].default_value = metal
    if emission:
        p.inputs["Emission Color"].default_value = couleur
        p.inputs["Emission Strength"].default_value = emission
    _materiaux[cle] = m
    return m


def vider():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _materiaux.clear()


def finir(obj, mat, biseau=0.0, lisse=False):
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    if biseau:
        mod = obj.modifiers.new("biseau", "BEVEL")
        mod.width = biseau
        mod.segments = 2
        mod.limit_method = "ANGLE"
    if lisse:
        for poly in obj.data.polygons:
            poly.use_smooth = True
    return obj


def boite(nom, taille, position, mat, biseau=0.02, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=position, rotation=rotation)
    o = bpy.context.object
    o.name = nom
    o.scale = taille
    bpy.ops.object.transform_apply(scale=True)
    return finir(o, mat, biseau)


def cylindre(nom, rayon, hauteur, position, mat, sommets=32, biseau=0.01, rotation=(0, 0, 0), echelle=(1, 1, 1)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=sommets, radius=rayon, depth=hauteur, location=position, rotation=rotation)
    o = bpy.context.object
    o.name = nom
    o.scale = echelle
    bpy.ops.object.transform_apply(scale=True)
    return finir(o, mat, biseau)


def sphere(nom, rayon, position, mat, echelle=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=rayon, location=position)
    o = bpy.context.object
    o.name = nom
    o.scale = echelle
    bpy.ops.object.transform_apply(scale=True)
    return finir(o, mat, lisse=True)


def tore(nom, rayon, epaisseur, position, mat, rotation=(0, 0, 0), echelle=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=rayon, minor_radius=epaisseur, major_segments=48, minor_segments=8, location=position, rotation=rotation)
    o = bpy.context.object
    o.name = nom
    o.scale = echelle
    bpy.ops.object.transform_apply(scale=True)
    return finir(o, mat, lisse=True)


def texte(nom, chaine, position, taille, mat, rotation=(math.pi / 2, 0, 0), relief=0.02):
    bpy.ops.object.text_add(location=position, rotation=rotation)
    o = bpy.context.object
    o.name = nom
    o.data.body = chaine
    o.data.size = taille
    o.data.extrude = relief
    o.data.align_x = "CENTER"
    o.data.align_y = "CENTER"
    bpy.ops.object.convert(target="MESH")
    return finir(bpy.context.object, mat)


def secteur(nom, r_int, r_ext, a0, a1, epaisseur, mat):
    """Part de roue : couronne entre deux angles, dans le plan XZ, extrudée selon Y."""
    me = bpy.data.meshes.new(nom)
    bm = bmesh.new()
    pas = 6
    pts = [(r_ext * math.cos(a0 + (a1 - a0) * i / pas), r_ext * math.sin(a0 + (a1 - a0) * i / pas)) for i in range(pas + 1)]
    pts += [(r_int * math.cos(a1 - (a1 - a0) * i / pas), r_int * math.sin(a1 - (a1 - a0) * i / pas)) for i in range(pas + 1)]
    face = bm.faces.new([bm.verts.new((x, 0, z)) for x, z in pts])
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    for v in [g for g in ext["geom"] if isinstance(g, bmesh.types.BMVert)]:
        v.co.y += epaisseur
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(nom, me)
    bpy.context.collection.objects.link(o)
    return finir(o, mat)


def exporter(nom, au_sol=True):
    maillages = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    for o in bpy.context.scene.objects:
        o.select_set(o.type == "MESH")
    bpy.context.view_layer.objects.active = maillages[0]
    bpy.ops.object.convert(target="MESH")  # applique les biseaux
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = nom
    # Origine au sol, au centre de l'empreinte.
    if au_sol:
        bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
        zmin = min((obj.matrix_world @ v.co).z for v in obj.data.vertices)
        obj.location = (0, 0, obj.location.z - zmin)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.export_scene.gltf(filepath=f"{SORTIE}/{nom}.glb", export_format="GLB", use_selection=True,
                              export_apply=True, export_yup=True, export_texcoords=False, export_normals=True)
    tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
    print(f"EXPORT {nom} {tris} triangles")


# ---------------------------------------------------------------- meubles
# Convention : l'avant des meubles regarde vers -Y dans Blender (soit +Z dans le jeu après export Y-up).
def roue_epoques():
    vider()
    boite("socle", (0.9, 0.6, 0.12), (0, 0, 0.06), materiau("vert"))
    boite("pied", (0.32, 0.26, 1.3), (0, 0, 0.77), materiau("vert"), 0.03)
    boite("filet_pied", (0.36, 0.3, 0.06), (0, 0, 1.42), materiau("or", rugosite=0.3, metal=0.6))
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.12, depth=0.24, location=(0, -0.2, 2.45 + 1.22), rotation=(math.pi / 2, 0, math.pi))
    finir(bpy.context.object, materiau("brique"))
    cylindre("axe", 0.06, 0.3, (0, -0.05, 2.45), materiau("or", rugosite=0.3, metal=0.7), 12, 0, rotation=(math.pi / 2, 0, 0))
    exporter("roue_pied")
    vider()
    cz = 0.0
    couleurs = ["jaune", "rouge", "feuille", "bleu", "sarcelle", "orange"]
    for i in range(12):
        a0 = math.radians(90 - i * 30)
        a1 = a0 - math.radians(30)
        s = secteur(f"secteur_{i}", 0.28, 1.05, a1, a0, 0.08, materiau(couleurs[i % 6], rugosite=0.5))
        s.location = (0, -0.14, cz)
        boite(f"rayon_{i}", (0.022, 0.1, 0.78), (0.665 * math.cos(a0), -0.15, cz + 0.665 * math.sin(a0)), materiau("creme"), 0, rotation=(0, math.pi / 2 - a0, 0))
    tore("jante", 1.08, 0.06, (0, -0.1, cz), materiau("or", rugosite=0.3, metal=0.7), rotation=(math.pi / 2, 0, 0))
    for i in range(12):
        a = math.radians(i * 30 + 15)
        sphere(f"ampoule_{i}", 0.04, (1.08 * math.cos(a), -0.18, cz + 1.08 * math.sin(a)), materiau("or", emission=3))
    cylindre("moyeu", 0.28, 0.16, (0, -0.2, cz), materiau("vert"), rotation=(math.pi / 2, 0, 0))
    tore("moyeu_or", 0.28, 0.03, (0, -0.28, cz), materiau("or", rugosite=0.3, metal=0.7), rotation=(math.pi / 2, 0, 0))
    texte("annee", "2046", (0, -0.3, cz), 0.17, materiau("or", emission=2))
    exporter("roue_disque", au_sol=False)


def table_cartes():
    vider()
    cylindre("plateau", 1.0, 0.1, (0, 0, 0.88), materiau("bois", rugosite=0.5), 48, 0.03, echelle=(1.35, 0.8, 1))
    cylindre("feutre", 0.9, 0.11, (0, 0, 0.885), materiau("feutre", rugosite=0.9), 48, 0, echelle=(1.35, 0.8, 1))
    tore("bord", 1.0, 0.045, (0, 0, 0.93), materiau("bois_clair", rugosite=0.4), echelle=(1.35, 0.8, 1))
    cylindre("colonne", 0.18, 0.75, (0, 0, 0.45), materiau("bois"), 24)
    cylindre("pied", 0.5, 0.08, (0, 0, 0.04), materiau("bois"), 32, 0.02)
    tore("anneau_or", 0.5, 0.025, (0, 0, 0.09), materiau("or", rugosite=0.3, metal=0.7))
    for i, (x, y) in enumerate([(-0.5, -0.2), (-0.15, -0.25), (0.2, -0.22)]):
        boite(f"carte_{i}", (0.16, 0.24, 0.006), (x, y, 0.945), materiau("creme"), 0.004, rotation=(0, 0, 0.1 * (i - 1)))
    for k in range(5):
        cylindre(f"jeton_a{k}", 0.055, 0.018, (0.55, 0.1, 0.95 + k * 0.02), materiau("turquoise", rugosite=0.4), 20, 0.004)
    for k in range(3):
        cylindre(f"jeton_b{k}", 0.055, 0.018, (0.7, -0.05, 0.95 + k * 0.02), materiau("or", rugosite=0.4), 20, 0.004)
    exporter("table_cartes")


def croupier():
    vider()
    # Robot croupier complet d'après la planche de personnage : casquette orange,
    # visière sombre, gilet vert bordé d'or, nœud papillon et plaque « 2046 ».
    # L'avant regarde vers -Y dans Blender, donc vers +Z après l'export Y-up.
    creme = materiau("creme", rugosite=0.45)
    blanc = materiau("blanc", rugosite=0.5)
    orange_vif = materiau("orange_vif", rugosite=0.38)
    orange_fonce = materiau("orange_fonce", rugosite=0.42)
    sombre = materiau("sombre", rugosite=0.3)
    gris = materiau("gris", rugosite=0.36, metal=0.35)
    vert = materiau("vert", rugosite=0.58)
    turquoise = materiau("turquoise", emission=1.6)
    dore = materiau("or", rugosite=0.3, metal=0.65)

    # Jambes et chaussures.
    for cote in (-1, 1):
        boite(f"hanche_{cote}", (0.2, 0.25, 0.28), (cote * 0.16, 0, 0.76), orange_fonce, 0.035)
        cylindre(f"cuisse_{cote}", 0.095, 0.31, (cote * 0.16, 0, 0.55), blanc, 12, 0.012)
        cylindre(f"genou_{cote}", 0.11, 0.12, (cote * 0.16, 0, 0.39), orange_vif, 12, 0.012, rotation=(math.pi / 2, 0, 0))
        cylindre(f"tibia_{cote}", 0.085, 0.32, (cote * 0.16, 0.01, 0.22), blanc, 12, 0.01)
        boite(f"chaussure_{cote}", (0.25, 0.36, 0.14), (cote * 0.16, -0.07, 0.08), sombre, 0.035)
        boite(f"semelle_{cote}", (0.27, 0.39, 0.035), (cote * 0.16, -0.08, 0.018), gris, 0.015)
        boite(f"bande_chaussure_{cote}", (0.26, 0.05, 0.075), (cote * 0.16, -0.23, 0.1), orange_vif, 0.01)

    # Bassin, torse et gilet.
    boite("bassin", (0.43, 0.29, 0.22), (0, 0, 0.91), blanc, 0.055)
    boite("ceinture", (0.45, 0.3, 0.065), (0, 0, 1.01), sombre, 0.018)
    boite("boucle", (0.09, 0.035, 0.07), (0, -0.17, 1.01), dore, 0.012)
    boite("torse_gilet", (0.5, 0.34, 0.57), (0, 0, 1.31), vert, 0.08)
    boite("plastron", (0.17, 0.028, 0.42), (0, -0.185, 1.33), creme, 0.012)
    for cote in (-1, 1):
        boite(
            f"revers_{cote}",
            (0.075, 0.026, 0.34),
            (cote * 0.13, -0.202, 1.46),
            turquoise,
            0.012,
            rotation=(0, cote * 0.28, 0),
        )
        boite(f"epaule_{cote}", (0.18, 0.3, 0.13), (cote * 0.3, 0, 1.58), creme, 0.045)
    for k in range(3):
        sphere(f"bouton_{k}", 0.025, (0.14, -0.21, 1.46 - k * 0.13), dore)
    texte("badge_2046", "2046", (-0.2, -0.275, 1.43), 0.05, dore, relief=0.004)

    # Nœud papillon.
    boite("noeud_g", (0.13, 0.04, 0.085), (-0.085, -0.275, 1.58), sombre, 0.018, rotation=(0, 0, -0.25))
    boite("noeud_d", (0.13, 0.04, 0.085), (0.085, -0.275, 1.58), sombre, 0.018, rotation=(0, 0, 0.25))
    sphere("noeud_centre", 0.045, (0, -0.29, 1.58), dore, (1, 0.45, 1))

    # Bras en trois segments, mains robotiques ouvertes.
    for cote in (-1, 1):
        sphere(f"epaule_rotule_{cote}", 0.095, (cote * 0.37, 0, 1.53), orange_vif)
        cylindre(
            f"bras_haut_{cote}", 0.075, 0.31,
            (cote * 0.43, 0, 1.35), creme, 12, 0.012,
            rotation=(0, cote * 0.17, 0),
        )
        sphere(f"coude_{cote}", 0.082, (cote * 0.455, 0, 1.17), orange_vif)
        cylindre(
            f"avant_bras_{cote}", 0.07, 0.31,
            (cote * 0.48, -0.01, 0.98), blanc, 12, 0.01,
            rotation=(0, cote * 0.1, 0),
        )
        boite(f"poignet_{cote}", (0.13, 0.13, 0.07), (cote * 0.5, 0, 0.8), gris, 0.02)
        boite(f"main_{cote}", (0.13, 0.11, 0.16), (cote * 0.5, -0.015, 0.68), blanc, 0.035)
        for doigt in (-1, 0, 1):
            boite(
                f"doigt_{cote}_{doigt}", (0.025, 0.055, 0.105),
                (cote * 0.5 + doigt * 0.035, -0.045, 0.57), gris, 0.012,
            )

    # Cou, visière et casquette.
    cylindre("cou", 0.1, 0.12, (0, 0, 1.67), gris, 12, 0.01)
    sphere("casque", 0.285, (0, 0, 1.91), orange_vif, (1.05, 1, 0.92))
    sphere("visage", 0.245, (0, -0.245, 1.9), sombre, (0.93, 0.34, 0.72))
    sphere("oeil_g", 0.042, (-0.075, -0.335, 1.93), turquoise)
    sphere("oeil_d", 0.042, (0.075, -0.335, 1.93), turquoise)
    boite("visiere", (0.5, 0.34, 0.035), (0, -0.18, 2.035), sombre, 0.025)
    boite("calotte", (0.31, 0.25, 0.07), (0, -0.015, 2.1), orange_fonce, 0.025)
    for cote in (-1, 1):
        cylindre(
            f"ecouteur_{cote}", 0.095, 0.06, (cote * 0.285, 0, 1.91),
            orange_fonce, 16, 0.012, rotation=(0, math.pi / 2, 0),
        )
        cylindre(
            f"ecouteur_centre_{cote}", 0.055, 0.068, (cote * 0.302, 0, 1.91),
            orange_vif, 16, 0.008, rotation=(0, math.pi / 2, 0),
        )
    # Deux bandes blanches sur le casque, visibles de face et de dos.
    for x in (-0.065, 0.065):
        boite(f"bande_casque_{x}", (0.035, 0.25, 0.015), (x, 0.03, 2.15), blanc, 0.006)
    exporter("croupier")


def distributeur():
    vider()
    me = bpy.data.meshes.new("caisse")
    bm = bmesh.new()
    # Profil de borne d'arcade (y = profondeur vers l'arrière, z = hauteur), extrudé en largeur.
    profil = [(-0.31, 0), (0.31, 0), (0.31, 1.8), (-0.24, 1.75), (-0.19, 1.15), (-0.31, 0.95)]
    face = bm.faces.new([bm.verts.new((-0.4, y, z)) for y, z in profil])
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    for v in [g for g in ext["geom"] if isinstance(g, bmesh.types.BMVert)]:
        v.co.x += 0.8
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    caisse = bpy.data.objects.new("caisse", me)
    bpy.context.collection.objects.link(caisse)
    finir(caisse, materiau("vert", rugosite=0.5), 0.015)
    boite("liseré_haut", (0.84, 0.66, 0.06), (0, 0, 1.82), materiau("or", rugosite=0.3, metal=0.7))
    boite("ecran", (0.6, 0.02, 0.42), (0, -0.23, 1.45), materiau("turquoise", emission=1.5), 0.01, rotation=(0.08, 0, 0))
    for i, x in enumerate((-0.16, 0, 0.16)):
        boite(f"rouleau_{i}", (0.12, 0.03, 0.22), (x, -0.245, 1.45), materiau("creme", emission=0.6), 0.01, rotation=(0.08, 0, 0))
    boite("fente", (0.3, 0.04, 0.16), (0, -0.33, 0.95), materiau("or", rugosite=0.3, metal=0.7), 0.01)
    boite("bac", (0.4, 0.08, 0.14), (0, -0.33, 0.4), materiau("sombre"), 0.02)
    for cote in (-1, 1):
        boite(f"montant_{cote}", (0.05, 0.64, 1.8), (cote * 0.425, 0, 0.9), materiau("or", rugosite=0.35, metal=0.6), 0.01)
    texte("titre", "BOOSTER", (0, -0.3, 1.7), 0.12, materiau("or", emission=2))
    exporter("distributeur_booster")


def comptoir():
    vider()
    boite("meuble", (1.6, 0.55, 0.95), (0, 0, 0.475), materiau("bois", rugosite=0.5), 0.03)
    boite("plateau", (1.72, 0.66, 0.06), (0, 0, 0.98), materiau("bois_clair", rugosite=0.4), 0.02)
    for x in (-0.4, 0.4):
        boite(f"panneau_{x}", (0.62, 0.02, 0.6), (x, -0.28, 0.5), materiau("bois_clair"), 0.01)
        boite(f"filet_{x}", (0.56, 0.025, 0.54), (x, -0.29, 0.5), materiau("or", rugosite=0.3, metal=0.6), 0.005)
    boite("chevalet", (0.62, 0.04, 0.3), (0, 0, 1.18), materiau("creme"), 0.01, rotation=(-0.15, 0, 0))
    texte("enseigne_1", "Échange", (0, -0.04, 1.23), 0.08, materiau("vert"), relief=0.005)
    texte("enseigne_2", "de savoir", (0, -0.04, 1.13), 0.08, materiau("vert"), relief=0.005)
    exporter("comptoir_echange")


def enseigne():
    vider()
    boite("cadre", (3.0, 0.12, 0.8), (0, 0, 0.4), materiau("vert"), 0.06)
    boite("liseré", (3.08, 0.1, 0.88), (0, 0.02, 0.4), materiau("or", rugosite=0.3, metal=0.7), 0.05)
    for i in range(7):
        a = math.radians(-60 + i * 20)
        boite(f"rayon_{i}", (0.07, 0.06, 0.38), (0.22 * math.sin(a), 0, 0.85 + 0.22 * math.cos(a)), materiau("or", rugosite=0.3, metal=0.7), 0.01, rotation=(0, a, 0))
    texte("casino", "CASINO", (0, -0.08, 0.52), 0.42, materiau("turquoise", emission=5), relief=0.03)
    texte("sous_titre", "DU TEMPS · 2046", (0, -0.08, 0.18), 0.15, materiau("creme", emission=2), relief=0.02)
    exporter("enseigne_neon")


def tableau_jackpot():
    vider()
    boite("panneau", (1.3, 0.1, 0.6), (0, 0, 0.3), materiau("vert"), 0.04)
    boite("cadre", (1.38, 0.08, 0.68), (0, 0.02, 0.3), materiau("or", rugosite=0.3, metal=0.7), 0.04)
    for i in range(14):
        x = -0.6 + i * (1.2 / 13)
        for z in (0.04, 0.56):
            sphere(f"ampoule_{i}_{z}", 0.03, (x, -0.06, z), materiau("or", emission=4))
    texte("jackpot", "2046", (0, -0.07, 0.3), 0.34, materiau("or", emission=4), relief=0.03)
    exporter("tableau_jackpot")


def panneau_responsable():
    vider()
    boite("panneau", (1.5, 0.06, 0.55), (0, 0, 0.275), materiau("vert"), 0.03)
    boite("cadre", (1.56, 0.05, 0.61), (0, 0.01, 0.275), materiau("or", rugosite=0.3, metal=0.6), 0.03)
    texte("ligne_1", "Jeu responsable :", (0, -0.04, 0.38), 0.1, materiau("creme", emission=0.4), relief=0.005)
    texte("ligne_2", "ici on ne mise que du savoir", (0, -0.04, 0.2), 0.075, materiau("creme", emission=0.4), relief=0.005)
    exporter("panneau_responsable")


def apercu_croupier():
    """Portrait détouré utilisé dans l'en-tête du casino."""
    bpy.ops.object.light_add(type="AREA", location=(-3, -4, 5))
    bpy.context.object.data.energy = 700
    bpy.context.object.data.size = 4
    bpy.ops.object.light_add(type="AREA", location=(3, -2, 2.5))
    bpy.context.object.data.energy = 450
    bpy.context.object.data.size = 3
    bpy.ops.object.camera_add(location=(0, -5.2, 1.22), rotation=(math.pi / 2, 0, 0))
    camera = bpy.context.object
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 2.35
    scene = bpy.context.scene
    scene.camera = camera
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x, scene.render.resolution_y = 512, 640
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "Standard"
    scene.render.filepath = APERCU
    bpy.ops.render.render(write_still=True)


for fabriquer in (roue_epoques, table_cartes, croupier, distributeur, comptoir, enseigne, tableau_jackpot, panneau_responsable):
    if CIBLE is None or CIBLE == fabriquer.__name__:
        fabriquer()

if CIBLE is not None:
    if CIBLE == "croupier":
        apercu_croupier()
    raise SystemExit(0)

# ---------------------------------------------------------------- aperçu d'ensemble
vider()
places = {
    "roue_pied": ((-2.2, 2.6, 0), 0), "roue_disque": ((-2.2, 2.6, 2.45), 0), "table_cartes": ((0, -0.2, 0), 0), "croupier": ((0, 0.75, 0.93), 0),
    "distributeur_booster": ((2.6, 2.2, 0), -0.35), "comptoir_echange": ((2.8, -0.9, 0), -math.pi / 2.4),
    "enseigne_neon": ((0, 2.85, 3.5), 0), "tableau_jackpot": ((2.2, 2.88, 2.3), 0), "panneau_responsable": ((0, 2.88, 2.3), 0),
}
for nom, (pos, angle) in places.items():
    bpy.ops.import_scene.gltf(filepath=f"{SORTIE}/{nom}.glb")
    for o in bpy.context.selected_objects:
        o.location = pos
        o.rotation_euler = (0, 0, angle)
bpy.ops.mesh.primitive_plane_add(size=9, location=(0, 0.5, 0))
finir(bpy.context.object, materiau("vert", rugosite=0.9))
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 3.15, 1.7))
bpy.context.object.scale = (8.4, 0.2, 3.4)
finir(bpy.context.object, materiau("creme", rugosite=0.9))
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x, scene.render.resolution_y = 1600, 900
scene.view_settings.view_transform = "Standard"
monde = bpy.data.worlds.new("ciel")
monde.use_nodes = True
fond = monde.node_tree.nodes["Background"]
fond.inputs["Color"].default_value = (0.75, 0.72, 0.66, 1)
fond.inputs["Strength"].default_value = 0.9
scene.world = monde
bpy.ops.object.light_add(type="SUN", location=(4, -6, 8), rotation=(math.radians(50), 0, math.radians(30)))
bpy.context.object.data.energy = 3.5
bpy.ops.object.light_add(type="AREA", location=(0, -3, 3.5))
bpy.context.object.data.energy = 300
bpy.context.object.data.size = 4
bpy.ops.object.camera_add(location=(0.4, -8.2, 3.4), rotation=(math.radians(78), 0, math.radians(2)))
scene.camera = bpy.context.object
scene.camera.data.lens = 24
scene.render.filepath = APERCU
bpy.ops.render.render(write_still=True)
print("APERCU", APERCU)
