"""Builds and draws the pictures of a 3D film in Blender. film3d.py starts it: python scene3d.py job.json, or blender -b -P scene3d.py -- job.json

Everything is made from simple shapes in code: no downloads, no image or video AI. Each frame is worked out from its time,
so the same recipe always gives the same film. Front is -Y. One unit is about one metre, and a grown-up is 1.75 tall.
"""
import json
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector

TAU = math.tau
HEX = lambda h: tuple(((int(h.lstrip("#")[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 if int(h.lstrip("#")[i:i + 2], 16) > 10 else int(h.lstrip("#")[i:i + 2], 16) / 255 / 12.92 for i in (0, 2, 4)) + (1,)
clamp = lambda v, a=0.0, b=1.0: max(a, min(b, v))
lerp = lambda a, b, k: a + (b - a) * k
smooth = lambda k: (lambda q: q * q * (3 - 2 * q))(clamp(k))
wave = lambda t, speed, size: math.sin(t * speed * TAU) * size


# ---------------------------------------------------------------- shapes and materials
class Kit:
    def __init__(self, look):
        self.look, self.cache = look, {}

    def mat(self, colour, rough=0.5, metal=0.0, glow=0.0, clear=0.0, alpha=1.0):
        key = (colour, rough, metal, glow, clear, alpha)
        if key in self.cache:
            return self.cache[key]
        m = bpy.data.materials.new("m"); m.use_nodes = True
        nodes, links = m.node_tree.nodes, m.node_tree.links; b = nodes["Principled BSDF"]
        rgba = HEX(colour)
        if self.look == "noir" and not glow:
            grey = 0.3 * rgba[0] + 0.59 * rgba[1] + 0.11 * rgba[2]; rgba = (grey, grey, grey, 1)
        b.inputs["Base Color"].default_value = rgba; b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
        if glow:
            b.inputs["Emission Color"].default_value = rgba; b.inputs["Emission Strength"].default_value = glow
        if clear:
            b.inputs["Transmission Weight"].default_value = clear; b.inputs["IOR"].default_value = 1.35
        if alpha < 1:
            b.inputs["Alpha"].default_value = alpha
        if self.look == "clay" and not glow and not clear:  # finger marks that move a little on every held picture
            b.inputs["Roughness"].default_value = 0.78; space = nodes.new("ShaderNodeTexCoord"); shift = nodes.new("ShaderNodeMapping"); shift.name = "boil"; n = nodes.new("ShaderNodeTexNoise"); bump = nodes.new("ShaderNodeBump")
            n.inputs["Scale"].default_value = 7; n.inputs["Detail"].default_value = 3; bump.inputs["Strength"].default_value = 0.32; bump.inputs["Distance"].default_value = 0.05
            links.new(space.outputs["Object"], shift.inputs["Vector"]); links.new(shift.outputs["Vector"], n.inputs["Vector"]); links.new(n.outputs[0], bump.inputs["Height"]); links.new(bump.outputs["Normal"], b.inputs["Normal"])
        self.cache[key] = m
        return m

    def _new(self, colour, parent, soft=True, **finish):
        o = bpy.context.active_object
        if soft:
            bpy.ops.object.shade_smooth()
        o.data.materials.append(colour if isinstance(colour, bpy.types.Material) else self.mat(colour, **finish))
        if parent:
            o.parent = parent
        return o

    def ball(self, at, size, colour, parent=None, detail=24, **finish):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=detail, ring_count=detail // 2, radius=1, location=at); o = self._new(colour, parent, **finish)
        o.scale = (size, size, size) if isinstance(size, (int, float)) else size
        return o

    def box(self, at, size, colour, parent=None, round_=0.0, turn=(0, 0, 0), **finish):
        bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=turn); o = self._new(colour, parent, soft=False, **finish); o.scale = size
        if round_:
            bpy.context.view_layer.objects.active = o; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
            b = o.modifiers.new("b", "BEVEL"); b.width = round_; b.segments = 4; bpy.ops.object.shade_smooth()
        return o

    def rod(self, at, r, high, colour, parent=None, r2=None, sides=24, turn=(0, 0, 0), soft=True, **finish):
        bpy.ops.mesh.primitive_cone_add(vertices=sides, radius1=r, radius2=r if r2 is None else r2, depth=high, location=at, rotation=turn); o = self._new(colour, parent, soft=False, **finish)
        if soft and sides > 8:
            for p in o.data.polygons:
                p.use_smooth = len(p.vertices) == 4 or r2 == 0
        return o

    def ring(self, at, r, thick, colour, parent=None, turn=(0, 0, 0), **finish):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=thick, location=at, rotation=turn); return self._new(colour, parent, **finish)

    def line(self, points, thick, colour, parent=None, **finish):
        c = bpy.data.curves.new("line", "CURVE"); c.dimensions = "3D"; c.bevel_depth = thick; c.bevel_resolution = 3; c.use_fill_caps = True
        s = c.splines.new("NURBS"); s.points.add(len(points) - 1); s.use_endpoint_u = True; s.order_u = 3
        for q, p in zip(s.points, points):
            q.co = (*p, 1)
        o = bpy.data.objects.new("line", c); bpy.context.collection.objects.link(o); c.materials.append(self.mat(colour, **finish)); o.parent = parent
        return o

    def words(self, text, at, size, colour, parent=None, deep=0.12, **finish):
        c = bpy.data.curves.new("words", "FONT"); c.body = text; c.align_x = "CENTER"; c.align_y = "CENTER"; c.size = size; c.extrude = size * deep; c.bevel_depth = size * 0.018; c.bevel_resolution = 2
        if FONT:
            c.font = bpy.data.fonts.load(FONT, check_existing=True)
        o = bpy.data.objects.new("words", c); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = (math.pi / 2, 0, 0); c.materials.append(self.mat(colour, **finish)); o.parent = parent
        return o

    def lamp(self, kind, at, power, colour="#ffffff", size=1.0, aim=None, angle=0.9):
        d = bpy.data.lights.new("lamp", kind); d.energy = power; d.color = HEX(colour)[:3]
        if kind == "AREA":
            d.size = size
        elif kind == "SUN":
            d.angle = size
        else:
            d.shadow_soft_size = size
        if kind == "SPOT":
            d.spot_size = angle; d.spot_blend = 0.6
        o = bpy.data.objects.new("lamp", d); bpy.context.collection.objects.link(o); o.location = at
        if aim is not None:
            o.rotation_euler = (Vector(aim) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
        return o


# ---------------------------------------------------------------- characters
# kind, height, skin or main colour, clothes, hair or second colour
CAST = {
    "girl": ("person", 1.2, "#a5683f", "#ff9f1c", "#2b1a1f", "braids"), "boy": ("person", 1.2, "#8d5634", "#2f8fe0", "#1d1418", "spiky"), "woman": ("person", 1.68, "#b87a50", "#c22d6e", "#23151b", "long"), "man": ("person", 1.75, "#96603c", "#2f8f63", "#1b1316", "short"),
    "grandma": ("person", 1.5, "#a86f49", "#7a4fb5", "#dcdce6", "bun"), "grandpa": ("person", 1.55, "#9a6641", "#d8c18f", "#e6e6ea", "bald"), "astronaut": ("person", 1.7, "#a5683f", "#eef1f7", "#2b1a1f", "helmet"), "detective": ("person", 1.75, "#a5683f", "#4a4238", "#2b1a1f", "hat"),
    "cat": ("animal", 1.05, "#f0953f", "#fff1dc", "#c8641e", "cat"), "bear": ("animal", 1.6, "#8a5836", "#e6c39a", "#6b4126", "bear"), "fox": ("animal", 1.15, "#ee6f2d", "#fff3e4", "#3b2320", "fox"), "rabbit": ("animal", 1.05, "#ecebf2", "#ffffff", "#ff9db0", "rabbit"), "panda": ("animal", 1.4, "#f7f7fa", "#ffffff", "#22202a", "panda"), "owl": ("animal", 1.0, "#8d7bb8", "#e2d8f3", "#ffb02e", "owl"), "dog": ("animal", 1.05, "#dcb27a", "#fff4e0", "#8a5836", "dog"),
    "robot": ("robot", 1.35, "#cfd8e3", "#3ec6d8", "#ff7a3c", ""), "ghost": ("ghost", 1.4, "#eef0ff", "#dfe4ff", "#8d8fd8", ""),
}
BROWS = {"normal": 0, "happy": 0.1, "excited": 0.25, "sad": 0.55, "crying": 0.7, "worried": 0.5, "scared": 0.7, "surprised": 0.3, "angry": -0.65, "tender": 0.25, "sly": -0.3, "proud": -0.1, "sleepy": 0.05}
SMILE = {"normal": 0.25, "happy": 0.9, "excited": 1, "sad": -0.75, "crying": -0.95, "worried": -0.4, "scared": -0.6, "surprised": 0, "angry": -0.65, "tender": 0.5, "sly": 0.6, "proud": 0.7, "sleepy": 0.1}
LID = {"sad": 0.3, "crying": 0.42, "tender": 0.28, "sly": 0.42, "sleepy": 0.62, "proud": 0.2, "angry": 0.18, "scared": -0.12, "surprised": -0.16, "excited": -0.06}
FACE = {"plain": "normal", "calm": "normal", "happy": "happy", "excited": "excited", "laughing": "excited", "proud": "proud", "tender": "tender", "hopeful": "happy", "curious": "surprised", "surprised": "surprised", "shocked": "surprised", "suspense": "worried", "secret": "sly", "worried": "worried", "scared": "scared", "desperate": "crying", "sad": "sad", "crying": "crying", "angry": "angry", "menace": "angry", "sly": "sly", "tired": "sleepy"}
OTHER = {"happy": "happy", "excited": "happy", "laughing": "happy", "surprised": "surprised", "shocked": "surprised", "suspense": "worried", "secret": "surprised", "worried": "worried", "scared": "scared", "desperate": "worried", "sad": "sad", "crying": "sad", "angry": "worried", "menace": "scared", "tender": "tender"}
# where the hands go: [x, y towards the viewer, z], from the shoulder, for an arm of length 1
HANDS = {
    "rest": lambda t: ((0.28, 0.1, -0.92), (0.28, 0.1, -0.92)), "talk": lambda t: ((0.42 + wave(t, 0.5, 0.1), 0.55, -0.35 + wave(t, 0.8, 0.16)), (0.42, 0.55, -0.3 + wave(t + 0.4, 0.7, 0.2))), "cheer": lambda t: ((0.45, 0.1, 0.85 + wave(t, 2.2, 0.08)), (0.45, 0.1, 0.85 - wave(t, 2.2, 0.08))),
    "scared": lambda t: ((-0.02, 0.5, 0.12 + wave(t, 9, 0.015)), (-0.02, 0.5, 0.12 - wave(t, 9, 0.015))), "sad": lambda t: ((0.12, 0.25, -0.95), (0.12, 0.25, -0.95)), "cry": lambda t: ((-0.12, 0.42, 0.42), (-0.12, 0.42, 0.42)), "point": lambda t: ((0.3, 0.1, -0.9), (0.62, 0.72, 0.1)), "wave": lambda t: ((0.3, 0.1, -0.9), (0.55 + wave(t, 1.8, 0.16), 0.2, 0.8)),
    "plead": lambda t: ((-0.24, 0.62, -0.18 + wave(t, 1.5, 0.05)), (-0.24, 0.62, -0.18 + wave(t, 1.5, 0.05))), "shrug": lambda t: ((0.72, 0.35, -0.12 + max(0, wave(t, 0.5, 0.2))), (0.72, 0.35, -0.12 + max(0, wave(t, 0.5, 0.2)))), "hips": lambda t: ((0.42, 0.12, -0.55), (0.42, 0.12, -0.55)), "whisper": lambda t: ((0.2, 0.2, -0.9), (-0.05, 0.5, 0.32)), "stomp": lambda t: ((0.4, 0.2, -0.7), (0.5, 0.8, -0.05 + abs(wave(t, 1.6, 0.2)))), "walk": lambda t: ((0.24, wave(t, 0.9, 0.45), -0.85), (0.24, -wave(t, 0.9, 0.45), -0.85)),
}
ACT = {"happy": "talk", "excited": "cheer", "laughing": "hips", "proud": "hips", "surprised": "shrug", "shocked": "scared", "suspense": "talk", "secret": "whisper", "worried": "plead", "scared": "scared", "desperate": "plead", "sad": "sad", "crying": "cry", "angry": "stomp", "menace": "point", "sly": "shrug", "tired": "sad"}


class Actor:
    """A puppet: a body, a head that turns, eyes, brows, a mouth that follows the voice, and arms and legs that bend."""

    def __init__(self, k, who, spot, size=1.0):
        kind, tall, main, cloth, extra, style = CAST[who]; self.k, self.who, self.kind, self.spot, self.seed = k, who, kind, Vector((spot[0], spot[1], spot[2] if len(spot) > 2 else 0)), sum(map(ord, who)) % 17
        root = self.root = bpy.data.objects.new(who, None); bpy.context.collection.objects.link(root); self.size = tall / 1.6 * size; head = self.head = bpy.data.objects.new("head", None); bpy.context.collection.objects.link(head); head.parent = root; self.skin = main
        fluffy = kind == "animal"; top = 1.08; self.headAt = top; self.bodyColour = main if kind != "person" else cloth
        # body
        if kind == "robot":
            k.box((0, 0, 0.72), (0.56, 0.42, 0.62), main, root, 0.1, metal=0.6, rough=0.35); k.box((0, -0.215, 0.76), (0.32, 0.03, 0.24), "#1a2433", root, 0.03, rough=0.2); self.light = k.ball((0, -0.24, 0.76), (0.05, 0.02, 0.05), cloth, root, glow=6); k.rod((0, 0, 1.06), 0.09, 0.12, "#5b6675", root)
        elif kind == "ghost":
            k.rod((0, 0, 0.72), 0.46, 1.05, main, root, r2=0.4, sides=40, rough=0.6, glow=0.25)
            for i in range(9):
                a = i / 9 * TAU; k.ball((math.cos(a) * 0.36, math.sin(a) * 0.36, 0.2), (0.13, 0.13, 0.17), main, root, 16, rough=0.6, glow=0.25)
        else:
            k.ball((0, 0, 0.72), (0.33, 0.27, 0.42), self.bodyColour, root)
            if fluffy:
                k.ball((0, -0.09, 0.68), (0.23, 0.21, 0.31), cloth, root)
            elif style in ("long", "bun", "braids"):
                k.rod((0, 0, 0.55), 0.42, 0.55, cloth, root, r2=0.22, sides=32)
            if style == "hat":
                k.rod((0, 0, 0.55), 0.38, 0.75, cloth, root, r2=0.26, sides=32)
        # head
        r = 0.4; self.r = r
        if kind == "robot":
            k.box((0, 0, 0.32), (0.74, 0.6, 0.56), main, head, 0.14, metal=0.6, rough=0.35); k.box((0, -0.3, 0.33), (0.6, 0.04, 0.4), "#121a28", head, 0.05, rough=0.15); k.rod((0, 0, 0.7), 0.02, 0.24, "#5b6675", head); k.ball((0, 0, 0.84), 0.06, extra, head, glow=5)
            for s in (-1, 1):
                k.rod((s * 0.4, 0, 0.32), 0.1, 0.08, extra, head, turn=(0, math.pi / 2, 0))
            front = -0.33
        elif kind == "ghost":
            k.ball((0, 0, 0.12), (0.41, 0.41, 0.42), main, head, 32, rough=0.6, glow=0.25); front = -0.395
        else:
            k.ball((0, 0, 0.34), (r, r * 0.94, r * 0.95), main, head, 32); front = -0.375
        cy, ez = (0.34, 0.38) if kind != "ghost" else (0.14, 0.18)
        if kind == "person":
            for s in (-1, 1):
                k.ball((s * 0.39, 0.01, 0.33), (0.06, 0.05, 0.09), main, head, 12)
            k.ball((0, -0.395, 0.3), (0.045, 0.05, 0.04), main, head, 12)
            if style == "helmet":
                k.ball((0, 0, 0.34), 0.56, "#dff1ff", head, 32, rough=0.04, alpha=0.13); k.ring((0, 0, -0.06), 0.36, 0.07, "#c3ccd9", head); k.box((0, 0.3, 0.78), (0.46, 0.22, 0.55), "#c3ccd9", root, 0.06)
            elif style != "bald":
                k.ball((0, 0.055, 0.42), (0.43, 0.41, 0.39), extra, head, 32, rough=0.7)
                if style == "spiky":
                    for i in range(9):
                        a = i / 9 * TAU; k.rod((math.cos(a) * 0.2, 0.06 + math.sin(a) * 0.2, 0.8), 0.13, 0.28, extra, head, r2=0, turn=(math.sin(a) * -0.6, math.cos(a) * 0.6, 0), rough=0.7)
                if style in ("bun",):
                    k.ball((0, 0.12, 0.86), 0.17, extra, head, rough=0.7)
                if style == "long":
                    k.ball((0, 0.2, 0.12), (0.4, 0.22, 0.48), extra, head, rough=0.7)
                if style == "braids":
                    for s in (-1, 1):
                        for i in range(4):
                            k.ball((s * (0.42 + i * 0.015), 0.04, 0.2 - i * 0.13), 0.1 - i * 0.008, extra, head, 16, rough=0.7)
            else:
                k.ball((0, -0.3, 0.12), (0.26, 0.14, 0.2), extra, head, rough=0.85)
            if style == "hat":
                k.rod((0, 0, 0.6), 0.6, 0.04, "#3a332b", head, sides=40); k.rod((0, 0, 0.76), 0.38, 0.3, "#3a332b", head, r2=0.32, sides=40); k.rod((0, 0, 0.65), 0.385, 0.07, "#17130f", head, sides=40)
            if who == "grandma" or who == "grandpa":
                for s in (-1, 1):
                    k.ring((s * 0.15, front - 0.075, ez), 0.125, 0.012, "#c89b3c", head, turn=(math.pi / 2, 0, 0), metal=0.9, rough=0.25)
        if fluffy:
            ear = {"cat": 1, "fox": 1.25}.get(style)
            for s in (-1, 1):
                if ear:
                    k.rod((s * 0.24, 0, 0.72), 0.15 * ear, 0.32 * ear, main, head, r2=0.01, sides=20, turn=(0, s * 0.32, 0)); k.rod((s * 0.24, -0.05, 0.71), 0.09 * ear, 0.24 * ear, cloth if style == "fox" else "#ffb3a6", head, r2=0.01, sides=20, turn=(0, s * 0.32, 0))
                elif style == "rabbit":
                    k.ball((s * 0.15, 0.02, 0.98), (0.09, 0.06, 0.34), main, head); k.ball((s * 0.15, -0.035, 0.98), (0.05, 0.035, 0.26), extra, head)
                elif style == "owl":
                    k.rod((s * 0.25, 0, 0.72), 0.09, 0.22, main, head, r2=0.0, sides=16, turn=(0, s * 0.5, 0)); k.ball((s * 0.15, -0.3, 0.38), (0.17, 0.08, 0.18), cloth, head); k.ball((s * 0.33, 0.02, 0.72), (0.1, 0.2, 0.33), main, root)
                elif style == "dog":
                    k.ball((s * 0.38, 0.02, 0.4), (0.09, 0.13, 0.24), extra, head)
                else:
                    k.ball((s * 0.29, 0.02, 0.68), 0.13, extra, head)
                if style == "panda":
                    k.ball((s * 0.155, -0.31, 0.38), (0.125, 0.08, 0.14), extra, head)
            if style == "owl":
                k.rod((0, -0.42, 0.3), 0.06, 0.16, extra, head, r2=0, sides=16, turn=(math.pi / 2 + 0.6, 0, 0))
            else:
                k.ball((0, -0.33, 0.22), (0.17, 0.13, 0.125), cloth, head); k.ball((0, -0.455, 0.275), (0.05, 0.035, 0.035), "#241a1e", head, 14, rough=0.2)
            if style in ("cat", "fox", "dog"):
                fat = {"fox": 0.13}.get(style, 0.055); k.line([(0, 0.2, 0.45), (0.15, 0.5, 0.4), (0.35, 0.62, 0.62), (0.4, 0.6, 0.95)], fat, main, root)
                if style == "fox":
                    k.ball((0.4, 0.6, 1.0), 0.14, cloth, root)
        # face
        glow = kind == "robot"; size_ = {"owl": 1.2, "ghost": 1.05}.get(style or kind, 1); self.eyes, self.brows, self.lids = [], [], []; self.ez, self.front = ez, front
        for s in (-1, 1):
            if glow:
                e = k.ball((s * 0.15, front - 0.01, ez), (0.075, 0.03, 0.09), cloth, head, 20, glow=5); self.eyes.append((e, None, e.location.copy()))
            else:
                e = k.ball((s * 0.15, front + 0.03, ez), (0.105 * size_, 0.07, 0.125 * size_), "#ffffff", head, 24, rough=0.15); p = k.ball((s * 0.15, front - 0.032, ez), (0.056 * size_, 0.022, 0.07 * size_), "#17101c", head, 18, rough=0.08); k_ = k.ball((s * 0.15 - 0.02, front - 0.053, ez + 0.028), 0.014, "#ffffff", p, 10, glow=1.5); k_.parent = head; self.eyes.append((e, p, p.location.copy())); self.shine = getattr(self, "shine", []) + [(k_, k_.location.copy())]
                lid = k.ball((s * 0.15, front + 0.022, ez), (0.115 * size_, 0.085, 0.135 * size_), {"panda": extra}.get(style, main), head, 24); self.lids.append(lid)
                cut = lid.modifiers.new("cut", "BOOLEAN"); cut.operation = "DIFFERENCE"; cutter = k.box((s * 0.15, front, ez - 0.2), (0.4, 0.4, 0.4), main, head); cutter.hide_render = cutter.hide_viewport = True; cut.object = cutter; lid["cut"] = 1; self.cutters = getattr(self, "cutters", []) + [cutter]
                b = k.box((s * 0.15, front - 0.03, ez + 0.19), (0.15, 0.035, 0.032), extra if kind == "person" and style not in ("helmet", "hat") else "#2b1a1f", head, 0.015); self.brows.append(b)
        mz = ez - (0.21 if kind == "person" else 0.235 if fluffy else 0.17); my = front - (0.02 if kind == "person" else 0.075 if fluffy and style != "owl" else 0.012); self.mouthAt = (my, mz)
        self.open = k.ball((0, my, mz), (0.1, 0.03, 0.05), "#4a1220" if not glow else cloth, head, 24, rough=0.5, glow=4 if glow else 0); self.tongue = None if glow else k.ball((0, my - 0.012, mz - 0.02), (0.05, 0.025, 0.02), "#e0607a", head, 16)
        self.lips = k.line([(-0.09, my, mz), (0, my - 0.02, mz), (0.09, my, mz)], 0.011, "#2b1419" if not glow else cloth, head, glow=4 if glow else 0); self.hasMouth = style != "owl"
        if not self.hasMouth:
            for o in (self.open, self.tongue, self.lips):
                o.hide_render = True
        self.tears = [k.ball((s * 0.17, front - 0.07, ez - 0.1), (0.022, 0.016, 0.034), "#8fd8ff", head, 12, rough=0.05, glow=0.6) for s in (-1, 1)]
        # arms and legs are redrawn for every frame
        self.limbs = []; hand = {"person": main if style != "helmet" else "#d2dae6", "robot": extra}.get(kind, main if kind != "ghost" else main); sleeve = cloth if kind == "person" else "#7f8b9b" if kind == "robot" else (extra if style == "panda" else main)
        for s in (-1, 1):
            self.limbs.append((s, "arm", k.rod((0, 0, 0), 0.065, 1, sleeve, root), k.rod((0, 0, 0), 0.058, 1, sleeve, root), k.ball((0, 0, 0), 0.066, sleeve, root, 16), k.ball((0, 0, 0), 0.088, hand, root, 18)))
            if kind != "ghost":
                trouser = {"person": "#3a4668" if style != "helmet" else cloth}.get(kind, sleeve); self.limbs.append((s, "leg", k.rod((0, 0, 0), 0.085, 1, trouser, root), k.rod((0, 0, 0), 0.075, 1, trouser, root), k.ball((0, 0, 0), 0.08, trouser, root, 16), k.ball((0, 0, 0), (0.1, 0.15, 0.07), {"person": "#b23a34"}.get(kind, sleeve), root, 18)))

    @staticmethod
    def stick(o, a, b):
        a, b = Vector(a), Vector(b); d = b - a; o.location = (a + b) / 2; o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); o.scale = (1, 1, max(0.001, d.length))

    def bend(self, parts, a, b, length, way):
        """Two bones from a to b, with the joint pushed towards `way`."""
        a, b = Vector(a), Vector(b); d = b - a; far = min(d.length, length * 0.998); b = a + d.normalized() * far; mid = (a + b) / 2; push = math.sqrt(max(0, (length / 2) ** 2 - (far / 2) ** 2)); joint = mid + Vector(way).normalized() * push
        upper, lower, knob, end = parts; self.stick(upper, a, joint); self.stick(lower, joint, b); knob.location = joint; end.location = b

    def pose(self, t, act="rest", face="normal", old=None, change=1.0, mouth=0.0, round_=0.0, turn=0.0, look=(0, 0), beat=0.0, step=0.0, at=None, nod=0.0):
        t += self.seed * 0.37; mix = lambda table: lerp(table.get(old or face, 0), table.get(face, 0), smooth(change)); brow, smile, lid = mix(BROWS), mix(SMILE), mix(LID); quiver = wave(t, 8, 0.006) if act in ("scared", "cry") else 0
        at = Vector(at) if at is not None else self.spot; up = abs(wave(t, 1.1, 0.12)) if act == "cheer" else abs(wave(step, 1, 0.035)) if step else 0; up += beat * 0.03; float_ = 0.12 + wave(t, 0.35, 0.06) if self.kind == "ghost" else 0
        squash = 1 + wave(t, 0.38, 0.008) - (0.03 if act in ("sad", "cry") else 0); self.root.location = at + Vector((quiver, 0, (up + float_) * self.size)); self.root.scale = (self.size / math.sqrt(squash), self.size / math.sqrt(squash), self.size * squash); lean = {"sad": 0.1, "cry": 0.12, "stomp": 0.12, "point": 0.08, "whisper": 0.12, "hips": -0.07, "plead": 0.1}.get(act, 0.02) + beat * 0.04; self.root.rotation_euler = (lean, wave(t, 0.23, 0.015), turn)
        self.head.location = (0, -0.02, self.headAt); self.head.rotation_euler = (0.05 + nod + (0.2 if act in ("sad", "cry") else 0) - look[1] * 0.35 + wave(t, 0.29, 0.02), wave(t, 0.21, 0.035) + (0.1 if face == "sly" else 0), look[0] * 0.4)
        shut = 1.0 if (t * 0.31 + self.seed * 0.13) % 1 < 0.035 else 0.0; cover = clamp(max(lid, shut), -0.3, 1.0)
        for i, (eye, pupil, home) in enumerate(self.eyes):
            if pupil:
                pupil.location = home + Vector((clamp(look[0], -1, 1) * 0.034, 0.004 * abs(look[0]), clamp(look[1], -1, 1) * 0.034)); shine, there = self.shine[i]; shine.location = there + (pupil.location - home); self.cutters[i].location.z = self.ez + 0.135 - 0.27 * clamp(cover, 0, 1) - 0.2; self.lids[i].hide_render = cover <= 0.02; wide = 1 - min(0, lid) * 0.9; eye.scale.z = 0.125 * wide
            else:
                eye.scale = (0.075, 0.03, 0.09 * (0.08 if shut else 1 - max(0, lid) * 0.6))
        for s, b in zip((-1, 1), self.brows):
            b.location.z = self.ez + 0.19 + max(0, brow) * 0.03 + (0.03 if lid < 0 else 0) + beat * 0.02 - (0.03 if brow < -0.3 else 0); b.rotation_euler = (0, s * brow * 0.75, 0)
        my, mz = self.mouthAt; w = 0.098 * (1 + round_ * (0.42 if round_ < 0 else 0.18)); opened = mouth > 0.06; bend = smile * 0.05; pts = self.lips.data.splines[0].points; pts[0].co = (-w, my + 0.012, mz + bend * 0.5, 1); pts[1].co = (0, my - 0.02, mz - bend, 1); pts[2].co = (w, my + 0.012, mz + bend * 0.5, 1)
        if self.hasMouth:
            self.lips.hide_render = opened; self.open.hide_render = not opened; self.open.scale = (w, 0.032, 0.014 + mouth * 0.085); self.open.location = (0, my + 0.004, mz - mouth * 0.03)
            if self.tongue:
                self.tongue.hide_render = mouth < 0.35; self.tongue.location = (0, my - 0.008, mz - mouth * 0.085); self.tongue.scale = (w * 0.6, 0.026, 0.022)
        for i, drop in enumerate(self.tears):
            q = (t * 0.55 + i * 0.5) % 1; drop.hide_render = not (face == "crying" and change > 0.6); drop.location.z = self.ez - 0.12 - q * 0.22
        left, right = HANDS.get(act, HANDS["rest"])(t if act != "walk" else step)
        for s, name, *parts in self.limbs:
            if name == "arm":
                x, y, z = left if s < 0 else right; z += beat * 0.12; wide = 0.27 if self.kind not in ("robot", "ghost") else 0.33; a = (s * wide, 0, 0.93); self.bend(parts, a, (s * (wide + x * 0.58), -y * 0.58, 0.93 + z * 0.58), 0.6, (s, 0.6, -0.6))
            else:
                swing = math.sin(step * TAU + (math.pi if s > 0 else 0)) if step else 0; lift = max(0, math.cos(step * TAU + (math.pi if s > 0 else 0))) * 0.12 if step else 0; self.bend(parts, (s * 0.15, 0, 0.42), (s * 0.16, -swing * 0.24, 0.07 + lift), 0.4, (0, -1, 0))

    def face_at(self):
        return self.root.location + Vector((0, 0, (self.headAt + 0.33) * self.size))


# ---------------------------------------------------------------- places. Each one returns what the camera and lights need.
def ground(k, colour, size=60, **finish):
    bpy.ops.mesh.primitive_plane_add(size=size); return k._new(colour, None, soft=False, **finish)


def studio(k, r, accent):
    c = bpy.data.meshes.new("cove"); pts, faces, w = [], [], 14; path = [(-9, 0)] + [(5 + math.sin(a) * 3, 3 - math.cos(a) * 3) for a in [i / 16 * math.pi / 2 for i in range(17)]] + [(8, 12)]
    for y, z in path:
        pts += [(-w, y, z), (w, y, z)]
    for i in range(len(path) - 1):
        faces.append((i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2))
    c.from_pydata(pts, [], faces); o = bpy.data.objects.new("cove", c); bpy.context.collection.objects.link(o); c.materials.append(k.mat(accent, rough=0.8))
    for p in c.polygons:
        p.use_smooth = True


def corridor(k, r, accent):
    wall, floor, long_ = "#c9b76a", "#8d7a45", 34
    k.box((0, long_ / 2 - 4, -0.05), (3.4, long_, 0.1), floor, rough=0.95); k.box((0, long_ / 2 - 4, 3.05), (3.4, long_, 0.1), "#d9d2b4", rough=0.9)
    for s in (-1, 1):
        k.box((s * 1.7, long_ / 2 - 4, 1.5), (0.1, long_, 3), wall, rough=0.85); k.box((s * 1.63, long_ / 2 - 4, 0.1), (0.05, long_, 0.2), "#efe6c4", rough=0.6)
        for i in range(7):
            y = 1 + i * 4.2 + (2.1 if s > 0 else 0); k.box((s * 1.63, y, 1.05), (0.07, 1.0, 2.1), "#6b4a2b", rough=0.55); k.ball((s * 1.55, y - 0.36, 1.0), 0.04, "#e0c060", metal=0.9, rough=0.25); k.box((s * 1.62, y, 2.32), (0.03, 0.3, 0.13), "#2a2118")
    for i in range(9):
        y = i * 3.6 - 1; k.box((0, y, 2.98), (1.0, 0.32, 0.05), "#fff3cf", glow=9 if i != 4 else 0.4)
        if i != 4:
            k.lamp("AREA", (0, y, 2.9), 62, "#ffe9b0", 0.8, (0, y, 0))
    k.box((0, long_ - 4, 1.5), (3.4, 0.1, 3), "#0c0a08")


def forest(k, r, accent, snow=False):
    ground(k, "#eef4ff" if snow else "#4d7a3c", 80, rough=0.95)
    for i in range(46):
        a = r.uniform(0, TAU); d = r.uniform(5.2, 20); x, y = math.cos(a) * d, math.sin(a) * d + 3
        if y < 1 and abs(x) < 4.5:
            continue
        h = r.uniform(2.6, 5.4); k.rod((x, y, h * 0.12), 0.12 * h / 3, h * 0.3, "#5a3b26", sides=8)
        for j in range(3):
            q = 1 - j * 0.26; k.rod((x, y, h * (0.34 + j * 0.22)), h * 0.24 * q, h * 0.38, r.choice(["#24543a", "#2e6b46", "#1f4a38"]), r2=0.0, sides=9, soft=False, rough=0.9)
            if snow:
                k.rod((x, y, h * (0.40 + j * 0.22)), h * 0.17 * q, h * 0.27, "#f5f9ff", r2=0.0, sides=9, soft=False, rough=0.8)
    for i in range(12):
        x, y = r.uniform(-6, 6), r.uniform(1.4, 9); k.ball((x, y, 0.05), (r.uniform(0.2, 0.6), 0.35, r.uniform(0.12, 0.3)), "#f7fbff" if snow else "#7d8790", detail=10, rough=0.9)


def snowforest(k, r, accent):
    forest(k, r, accent, True)


def campfire(k, r, accent):
    forest(k, r, accent)
    for i in range(6):
        a = i / 6 * TAU; k.rod((math.cos(a) * 0.22, -1.1 + math.sin(a) * 0.22, 0.14), 0.06, 0.62, "#4a2f1d", sides=10, turn=(math.sin(a) * 1.0, -math.cos(a) * 1.0, 0))
    k.fire = [k.rod((x, -1.1 + y, z), w, h, c, r2=0, sides=14, glow=g) for x, y, z, w, h, c, g in ((0, 0, 0.36, 0.2, 0.62, "#ff6a1a", 7), (0.05, -0.06, 0.32, 0.13, 0.46, "#ffb02e", 11), (-0.05, 0.02, 0.28, 0.08, 0.3, "#fff0a8", 16))]
    k.fireLamp = k.lamp("POINT", (0, -1.2, 0.75), 130, "#ff8a3a", 0.35)


def street(k, r, accent):
    ground(k, "#17181f", 90, rough=0.18)
    for s in (-1, 1):
        k.box((s * 4.4, 14, 0.06), (2.4, 50, 0.14), "#33343d", rough=0.7)
        for i in range(8):
            y = -2 + i * 4.4; h = r.uniform(5, 11); x = s * (7.4 + r.uniform(-0.3, 0.6)); k.box((x, y, h / 2), (3.6, 4.1, h), r.choice(["#2b2c3a", "#3a2f3b", "#26313c", "#3b3a44"]), rough=0.85)
            for a in range(3):
                for b in range(int(h / 1.35)):
                    lit = r.random() < 0.42; k.box((x - s * 1.81, y - 1.25 + a * 1.25, 1.3 + b * 1.35), (0.05, 0.62, 0.8), r.choice(["#ffd27a", "#ffb35c", "#9fd8ff"]) if lit else "#10131c", glow=2.6 if lit else 0, rough=0.2)
        for i in range(4):
            y = i * 6.5; k.rod((s * 3.5, y, 1.9), 0.05, 3.8, "#1c1d24", sides=10); k.ball((s * 3.3, y, 3.8), 0.14, "#ffdca0", detail=14, glow=14); k.lamp("POINT", (s * 3.2, y, 3.6), 85, "#ffca80", 0.2)
    k.box((-5.52, 2.2, 3.1), (0.08, 1.6, 0.6), "#ff2f8e", glow=9); k.box((5.52, 6.6, 3.4), (0.08, 0.6, 1.8), "#24d8ff", glow=9); k.lamp("AREA", (-4.9, 2.2, 3), 140, "#ff2f8e", 1.4, (0, 1, 0.8)); k.lamp("AREA", (4.9, 6.6, 3), 120, "#24d8ff", 1.4, (0, 2, 0.8))


def moon(k, r, accent):
    g = ground(k, "#9a9aa6", 60, rough=1.0); sky("#010208", "#01020a", 0.03)
    for i in range(20):
        x, y = r.uniform(-9, 9), r.uniform(0.8, 22); k.ring((x, y, 0), r.uniform(0.3, 1.5), r.uniform(0.05, 0.16), "#8b8b98", rough=1.0)
    for i in range(16):
        x, y = r.uniform(-8, 8), r.uniform(1.6, 16); k.ball((x, y, 0.05), (r.uniform(0.1, 0.4), 0.2, r.uniform(0.08, 0.24)), "#82828f", detail=8, rough=1.0)
    for i in range(170):
        a, h = r.uniform(-1.3, 1.3), r.uniform(1, 34); k.ball((math.sin(a) * 46, math.cos(a) * 46, h), r.uniform(0.04, 0.12), "#ffffff", detail=6, glow=6)
    e = k.ball((5.2, 30, 13), 4.6, "#2f7fd8", detail=48, rough=0.4); k.planet = e
    for i in range(34):
        a, b = r.uniform(0, TAU), r.uniform(-1.1, 1.1); q = Vector((math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b))); o = k.ball(q * 0.93, (r.uniform(0.1, 0.32), r.uniform(0.1, 0.26), r.uniform(0.08, 0.2)), r.choice(["#4fae6a", "#5bbd74", "#ffffff", "#f2f7ff"]), e, 12, rough=0.8)


def island(k, r, accent):
    ground(k, "#2b8fb8", 160, rough=0.12); k.ball((0, 1.2, -0.75), (3.6, 2.9, 1.05), "#e9cf96", detail=20, rough=0.95); k.ball((0.2, 1.5, -0.62), (2.7, 2.1, 1.1), "#6fae4e", detail=16, rough=0.95)
    for x, y, h, lean in ((-1.35, 1.9, 2.7, 0.25), (1.7, 2.2, 2.2, -0.3), (1.15, 2.9, 3.0, -0.12)):
        k.line([(x, y, 0.2), (x + lean * 0.4, y, h * 0.5), (x + lean * 1.7, y, h)], 0.08, "#7a5433")
        for i in range(7):
            a = i / 7 * TAU; k.line([(x + lean * 1.7, y, h), (x + lean * 1.7 + math.cos(a) * 0.5, y + math.sin(a) * 0.5, h + 0.22), (x + lean * 1.7 + math.cos(a) * 1.0, y + math.sin(a) * 1.0, h - 0.3)], 0.055, "#3f8f45")
    for i in range(9):
        k.ball((r.uniform(-24, 24), r.uniform(24, 40), r.uniform(6, 15)), (r.uniform(1.6, 3.6), 1.2, r.uniform(0.6, 1.2)), "#ffffff", detail=14, rough=1.0)


def roof(k, r, accent):
    k.box((0, -1.5, -0.1), (6.4, 11, 0.2), "#8a6a5a", rough=0.9)
    for s in (-1, 1):
        k.box((s * 3.2, -1.5, 0.3), (0.16, 11, 0.6), "#a37d68", rough=0.9)
    k.box((0, 4, 0.3), (6.4, 0.16, 0.6), "#a37d68", rough=0.9); k.rod((2.2, 2.9, 0.75), 0.55, 1.1, "#2f3b4d", sides=28); k.line([(-3, 2.8, 2.0), (0, 2.9, 1.75), (3, 2.8, 2.0)], 0.012, "#d8d8d8")
    for i, c in enumerate(("#ff7f6a", "#ffd06a", "#6ac7ff")):
        k.box((-1.7 + i * 1.0, 2.84, 1.6), (0.55, 0.02, 0.6), c, rough=0.9)
    for i in range(34):
        x, y, h = r.uniform(-22, 22), r.uniform(9, 34), r.uniform(1, 5.5); k.box((x, y, h / 2 - 4), (r.uniform(1.8, 3.4), 2.4, h + 2), r.choice(["#2c2b45", "#35304f", "#28304a"]), rough=0.9)
        for j in range(3):
            if r.random() < 0.7:
                k.box((x + r.uniform(-0.6, 0.6), y - 1.23, h - 3.6 - j * 0.8), (0.3, 0.04, 0.36), "#ffcf7a", glow=3)
    for i in range(120):
        a, h = r.uniform(-1.2, 1.2), r.uniform(3, 32); k.ball((math.sin(a) * 46, math.cos(a) * 46, h), r.uniform(0.04, 0.1), "#ffffff", detail=6, glow=6)


def stairs(k, r, accent):
    k.box((0, 1, -0.1), (7, 9, 0.2), "#4b3526", rough=0.6); k.box((0, 6.2, 3), (7, 0.2, 6.2), "#3b4a4a", rough=0.9)
    for s in (-1, 1):
        k.box((s * 3.4, 1, 3), (0.2, 11, 6.2), "#324040", rough=0.9)
    for i in range(13):
        k.box((0.3, 1.9 + i * 0.32, 0.12 + i * 0.24), (2.2, 0.36, 0.24 + i * 0.001), "#6b4a31", None, 0.02, rough=0.5)
        k.rod((1.45, 1.9 + i * 0.32, 0.62 + i * 0.24), 0.03, 0.8, "#2a1b12", sides=8); k.rod((-0.85, 1.9 + i * 0.32, 0.62 + i * 0.24), 0.03, 0.8, "#2a1b12", sides=8)
    for x in (1.45, -0.85):
        k.line([(x, 1.7, 0.98), (x, 3.8, 2.55), (x, 5.9, 4.12)], 0.05, "#3a2416")
    for x, z in ((-2.4, 2.3), (2.5, 2.6)):
        k.box((x, 6.08, z), (0.9, 0.06, 1.15), "#8a6a34", metal=0.6, rough=0.4); k.box((x, 6.04, z), (0.72, 0.06, 0.96), "#141414")
    k.lamp("SPOT", (-1.2, 5.4, 6.2), 600, "#bcd4ff", 0.25, (0.2, 3.2, 0.6), 0.75)


def stage(k, r, accent):
    k.box((0, 1.5, -0.15), (9, 6, 0.3), "#6a4327", rough=0.35)
    k.box((0, -1.42, -0.75), (9, 0.1, 0.9), "#3a0a14", rough=0.8); k.box((0, -9, -1.25), (40, 24, 0.1), "#160810", rough=0.5)  # the dark hall in front
    for i in range(30):
        x = -4.4 + i * 0.304; k.rod((x, 4.1 + (i % 2) * 0.16, 2.6), 0.2, 5.4, "#a3122c", sides=16, rough=0.75)
    for i in range(9):
        k.ball((-3.6 + i * 0.9, -1.2, 0.08), 0.07, "#ffe1a0", detail=12, glow=9)


def pedestal(k, r, accent):
    studio(k, r, accent); k.rod((0, 0, 0.16), 0.95, 0.32, "#ffffff", sides=64, rough=0.35); k.rod((0, 0, 0.36), 0.74, 0.08, "#f3f3f6", sides=64, rough=0.35)


WORLDS = {"studio": studio, "pedestal": pedestal, "corridor": corridor, "forest": forest, "snowforest": snowforest, "campfire": campfire, "street": street, "moon": moon, "island": island, "roof": roof, "stairs": stairs, "stage": stage}


def sky(low, high, strength):
    w = bpy.data.worlds.new("sky"); bpy.context.scene.world = w; w.use_nodes = True; n, l = w.node_tree.nodes, w.node_tree.links; bg = n["Background"]; geo = n.new("ShaderNodeTexCoord"); split = n.new("ShaderNodeSeparateXYZ"); ramp = n.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].color = HEX(low); ramp.color_ramp.elements[1].color = HEX(high); ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[1].position = 0.55
    l.new(geo.outputs["Generated"], split.inputs[0]); l.new(split.outputs[2], ramp.inputs[0]); l.new(ramp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength


LIGHTS = ("day", "golden", "night", "studio", "neon", "horror", "soft")


def light(k, name, world):
    inside = world in ("corridor", "stairs")
    if name == "day":
        sky("#cfeaff", "#5fb0f0", 0.85); k.lamp("SUN", (4, -6, 9), 3.6, "#fff4dd", 0.05, (0, 0, 0))
    elif name == "golden":
        sky("#ffb56b", "#5a6fb0", 0.7); k.lamp("SUN", (-8, -4, 3.2), 4.6, "#ffb066", 0.04, (0, 1, 0.6)); k.lamp("AREA", (4, -5, 3), 90, "#9fc0ff", 3, (0, 0, 1))
    elif name == "night":
        sky("#2a3560", "#0a1030", 0.35 if not inside else 0.12); k.lamp("SUN", (5, 6, 9), 0.9, "#9db8ff", 0.05, (0, 0, 0)); k.lamp("AREA", (-3, -5, 3.4), 270 if world != "campfire" else 14, "#ffd9b0", 2.4, (0, 0, 1))
    elif name == "studio":
        sky("#ffffff", "#ffffff", 0.35); k.lamp("AREA", (-3.4, -4.2, 4.4), 330, "#fff6ea", 2.6, (0, 0, 0.9)); k.lamp("AREA", (4, -3, 2.4), 110, "#dfeaff", 3, (0, 0, 0.9)); k.lamp("AREA", (0.5, 3.6, 4.4), 260, "#ffffff", 1.6, (0, 0, 1))
    elif name == "neon":
        sky("#1a0f33", "#05040f", 0.3); k.lamp("AREA", (-3.6, -2.4, 2.6), 170, "#ff2f9e", 1.8, (0, 0, 1)); k.lamp("AREA", (3.6, -2.2, 2.4), 150, "#1fd4ff", 1.8, (0, 0, 1)); k.lamp("AREA", (0, -5, 3), 40, "#ffffff", 2, (0, 0, 1))
    elif name == "horror":
        sky("#0a1018", "#020308", 0.1); k.torch = k.lamp("SPOT", (0.6, -4.6, 0.9), 520, "#dfe9ff", 0.08, (0, 1, 1.3), 0.6); k.lamp("AREA", (-3, 4, 3), 40, "#5f7fb0", 1.6, (0, 0, 1))
    else:
        sky("#ffe9dc", "#d8d6f0", 0.75); k.lamp("AREA", (-3, -5, 5), 300, "#fff0e0", 4, (0, 0, 1))


# ---------------------------------------------------------------- things to put in a shot
def product(k, thing, accent):
    root = bpy.data.objects.new("product", None); bpy.context.collection.objects.link(root); kind = thing.get("shape", "bottle"); colour = thing.get("colour", accent); z = 0.4
    if kind == "bottle":
        k.rod((0, 0, z + 0.62), 0.36, 1.24, colour, root, sides=64, rough=0.2); k.ball((0, 0, z + 1.24), (0.36, 0.36, 0.2), colour, root, 48, rough=0.2); k.rod((0, 0, z + 1.5), 0.13, 0.26, "#f4f4f7", root, sides=40, rough=0.3); k.rod((0, 0, z + 1.68), 0.17, 0.16, "#22222a", root, sides=40, rough=0.35); k.rod((0, 0, z + 0.62), 0.364, 0.66, "#fffdf8", root, sides=64, rough=0.6); face = -0.375
    elif kind == "box":
        k.box((0, 0, z + 0.72), (1.0, 0.5, 1.4), colour, root, 0.03, rough=0.45); face = -0.262
    elif kind == "phone":
        k.box((0, 0, z + 0.9), (0.86, 0.1, 1.74), "#1b1c22", root, 0.05, rough=0.2, metal=0.5); k.box((0, -0.052, z + 0.9), (0.78, 0.012, 1.64), colour, root, 0.02, glow=1.3); face = -0.066
    else:
        k.ball((0, 0, z + 0.62), 0.6, colour, root, 48, rough=0.2); face = -0.64
    if thing.get("name"):
        n = thing["name"]; k.words(n, (0, face, z + (0.62 if kind != "phone" else 1.0)), min(0.34, (0.46 if kind == "bottle" else 0.6 if kind == "phone" else 0.8) / max(3, len(n)) / 0.6), "#22222a" if kind == "bottle" else "#ffffff", root, 0.03)
    return root


class Weather:
    def __init__(self, k, kind, r):
        self.kind = kind; count = {"snow": 150, "rain": 150, "embers": 40, "stars": 0, "confetti": 110, "dust": 60}.get(kind, 0); self.bits = []
        shades = {"snow": ["#ffffff"], "rain": ["#bcd6ff"], "embers": ["#ff8a2a"], "confetti": ["#ff4d6a", "#ffd23a", "#3ac0ff", "#5fe07a"], "dust": ["#fff0cf"]}.get(kind, ["#ffffff"])
        for i in range(count):
            p = [r.uniform(-4, 4), r.uniform(-2.6, 6), r.random()]; c = r.choice(shades)
            o = k.box((0, 0, 0), (0.07, 0.01, 0.05), c) if kind == "confetti" else k.ball((0, 0, 0), {"snow": r.uniform(0.018, 0.045), "rain": (0.006, 0.006, 0.16), "embers": 0.016, "dust": 0.01}[kind], c, detail=6, glow=0 if kind == "snow" else 1.2 if kind == "rain" else 9 if kind == "embers" else 2); self.bits.append((o, p, r.uniform(0.7, 1.3), r.uniform(0, TAU)))

    def move(self, t):
        for o, (x, y, q), v, a in self.bits:
            speed = {"snow": -0.16, "rain": -1.9, "embers": 0.22, "confetti": -0.3, "dust": 0.02}[self.kind] * v; h = ((q + t * speed) % 1) * 5; o.location = (x + math.sin(t * 0.9 * v + a) * (0.3 if self.kind != "rain" else 0), y * (0.3 if self.kind == "embers" else 1), h if self.kind != "embers" else h * 0.7 + 0.3)
            if self.kind == "confetti":
                o.rotation_euler = (t * 5 * v + a, t * 3 + a, a)


# ---------------------------------------------------------------- one shot
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def begin(job):
    s = bpy.context.scene; s.render.engine = "CYCLES" if job["quality"] != "draft" else "BLENDER_WORKBENCH"; s.render.resolution_x, s.render.resolution_y = job["size"]; s.render.resolution_percentage = 100; s.render.image_settings.file_format = "JPEG"; s.render.image_settings.quality = 93; s.render.fps = 24
    s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast" if job["look"] != "noir" else "AgX - High Contrast"
    if job["quality"] == "draft":
        s.display.shading.light = "STUDIO"; s.display.shading.color_type = "MATERIAL"; s.display.shading.show_shadows = True; s.display.shading.show_cavity = True; return s
    c = s.cycles; fast = job["quality"] == "fast"; c.samples = {"fast": 6, "good": 24, "best": 160}[job["quality"]]; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = (2, 1, 1, 2) if fast else (4, 2, 2, 4); c.denoising_quality = "FAST" if fast else "HIGH"; c.denoising_prefilter = "FAST" if fast else "ACCURATE"; c.caustics_reflective = c.caustics_refractive = False; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.06; s.render.use_persistent_data = True
    for kind in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):  # a graphics card, if there is one
        try:
            p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = kind; p.get_devices()
            if any(d.type == kind for d in p.devices):
                for d in p.devices:
                    d.use = True
                c.device = "GPU"; break
        except Exception:  # this kind is not in this build
            continue
    return s


def materials_colour(k):
    for (colour, *_), m in k.cache.items():
        m.diffuse_color = HEX(colour)


def draw_shot(job, index, shot, first_frame):
    clear(); s = begin(job); r = random.Random(41 + index); k = Kit(job["look"]); accent = shot.get("colour") or job.get("accent", "#ffb03b"); world = shot.get("world", "studio")
    WORLDS[world](k, r, accent); light(k, shot.get("light", "studio" if world in ("studio", "pedestal", "stage") else "night" if world in ("corridor", "stairs", "street", "campfire", "moon", "roof") else "day"), world)
    if world == "moon":
        sky("#010208", "#01020a", 0.25)
    cast = shot.get("cast", []); places = ([0], [-0.72, 0.72], [-1.2, 0, 1.2])[min(2, max(0, len(cast) - 1))]
    actors = [Actor(k, c["who"], c.get("at") or (places[i % 3], 0), c.get("size", 1)) for i, c in enumerate(cast)]
    goods = product(k, shot["product"], accent) if shot.get("product") else None; title = shot.get("title"); words = None
    if title:
        text = title["text"]; rows = text.split("\n"); size = min(title.get("size", 1.1), 2.5 / max(3, max(len(v) for v in rows)) / 0.7) if job["size"][0] < job["size"][1] else min(title.get("size", 1.3), 6.4 / max(3, max(len(v) for v in rows)) / 0.62); words = [k.words(v, (0, title.get("y", 1.2 if cast else 0), title.get("z", 2.6 if cast else 1.25) + (len(rows) - 1 - 2 * i) * size * 0.55), size, title.get("colour", accent if cast or world != "studio" else "#ffffff"), None, 0.16, rough=0.25, metal=title.get("metal", 0), glow=title.get("glow", 0)) for i, v in enumerate(rows)]
    gone = k.ball((1.7, 20, 5.9), 1.5, "#fff3c4", detail=32, glow=2.4) if shot.get("moon") else None
    weather = Weather(k, shot["effect"], r) if shot.get("effect") in ("snow", "rain", "embers", "confetti", "dust") else None
    if shot.get("fog"):
        v = bpy.data.materials.new("fog"); v.use_nodes = True; n = v.node_tree; n.nodes.clear(); out = n.nodes.new("ShaderNodeOutputMaterial"); vol = n.nodes.new("ShaderNodeVolumeScatter"); vol.inputs["Density"].default_value = 0.03 * shot["fog"]; n.links.new(vol.outputs[0], out.inputs["Volume"]); k.box((0, 8, 3), (30, 34, 8), v)
    materials_colour(k); cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); bpy.context.collection.objects.link(cam); s.camera = cam; tall = job["size"][1] > job["size"][0]; cam.data.lens = shot.get("lens", 50); cam.data.sensor_fit = "HORIZONTAL" if not tall else "VERTICAL"; cam.data.sensor_height = cam.data.sensor_width = 36; seconds, lines, held = shot["seconds"], shot.get("lines", []), job["held"]; move = shot.get("camera", "push"); view = None
    heads = [a.spot + Vector((0, 0, 1.42 * a.size)) for a in actors]; middle = sum(heads, Vector()) / len(heads) if heads else Vector((0, 0, 1.15 if goods else 1.25)); wide = max([abs(h.x - middle.x) for h in heads] + [0]); base = max(3.5 if tall else 3.3, wide * (5.6 if tall else 2.6) + 2.4) * (1 if actors else 1.18) / shot.get("close", 1); base *= 1.35 if words and not actors else 1; base *= max([a.size for a in actors] + [0.75]) ** 0.5
    for f in range(first_frame, first_frame + round(seconds * 24), held):
        t = (f - first_frame) / 24; q = t / seconds; now = next((l for l in reversed(lines) if t >= l["at"]), None); live = now if now and t < now["at"] + now["seconds"] else None; beat = max([math.exp(-((t - live["at"] - b - 0.05) ** 2) / 0.012) for b in live.get("strong", [])] + [0]) if live else 0
        for i, (a, c) in enumerate(zip(actors, cast)):
            mine = now is not None and now.get("by", 1) - 1 == i; feel = now["feel"] if now else "plain"; strong = now and now.get("power", 0.8) > 0.4; act, face, old, change = c.get("do", "rest"), c.get("face", "normal"), c.get("face", "normal"), 1.0; mouth = (0, 0)
            if now and strong:
                if mine:
                    face, change = FACE.get(feel, "normal") if feel not in ("plain", "calm") else face, (t - now["at"] + 0.12) / 0.2
                    if live and act not in ("walk",):
                        act = ACT.get(feel, "talk")
                    elif feel in ("sad", "crying"):
                        act = "sad" if act == "rest" else act
                else:
                    face, change = OTHER.get(feel, face), (t - now["at"] - 0.3) / 0.35
            if live and mine:
                mouth = live["lips"][min(len(live["lips"]) - 1, int((t - live["at"]) * 30))]
            speaker = next((actors[l["by"] - 1] for l in [live] if l and l.get("by", 1) <= len(actors)), None); turn, look = c.get("turn", 0), [0, 0]
            if speaker and speaker is not a and not c.get("front"):
                d = speaker.spot.x - a.spot.x; look = [clamp(d * 0.6, -0.75, 0.75), 0]; turn += clamp(d * 0.2, -0.26, 0.26)
            elif len(actors) > 1 and not c.get("front") and speaker is a:
                d = sum(b.spot.x for b in actors if b is not a) / (len(actors) - 1) - a.spot.x; look = [clamp(d * 0.4, -0.55, 0.55), 0]; turn += clamp(d * 0.16, -0.2, 0.2)
            if c.get("look"):
                look = c["look"]
            spot, step = a.spot.copy(), 0.0
            if c.get("to"):
                go = clamp(t / (seconds * c.get("walk", 0.9))); target = Vector((*c["to"], 0)); spot = a.spot.lerp(target, go); step = (target - a.spot).length * go * 1.15 / a.size if go < 1 else 0; d = target - a.spot
                if go < 1:
                    act = "walk" if not live else act; turn = math.atan2(d.x, -d.y)
            a.pose(t, act, face, old, clamp(change), mouth[0], mouth[1], turn, look, beat if mine else 0, step, spot)
        if goods:
            goods.rotation_euler = (0, 0, (q * TAU if move == "turn" else math.sin(t * 0.8) * 0.35)); drop = clamp(t / 0.55); goods.location.z = (1 - drop) ** 2 * 3 + (abs(math.sin(drop * 9)) * (1 - drop) * 0.2) if not index and move != "turn" else 0
        if words:
            for i, o in enumerate(words):
                p = clamp((t - i * 0.18) / 0.5); o.location.z = o.get("z", None) or o.location.z; o["z"] = o.location.z; e = 1 - (1 - p) ** 3; o.location = (0, o.location.y, o["z"]); o.scale = (1, 1, 1); o.rotation_euler = (math.pi / 2 + (1 - e) * (1.4 if index else 0.5), 0, math.sin(t * 0.9 + i) * 0.05)
        if weather:
            weather.move(t)
        if gone:
            fade = clamp((t - shot["moon"].get("gone", 1e9)) / 0.35) if isinstance(shot["moon"], dict) else 0; gone.scale = (1.5 * (1 - fade) + 0.001,) * 3
        if hasattr(k, "fire"):
            for i, o in enumerate(k.fire):
                o.scale = (1 + math.sin(t * 13 + i * 2) * 0.08, 1, 1 + math.sin(t * 17 + i) * 0.14 + math.sin(t * 7.3) * 0.1); o.rotation_euler = (math.sin(t * 9 + i) * 0.07, math.cos(t * 11 + i) * 0.09, 0)
            k.fireLamp.data.energy = 130 + math.sin(t * 19) * 16 + math.sin(t * 7.7) * 22
        if hasattr(k, "torch"):
            k.torch.data.energy = 520 * (0.12 if math.sin(t * 23) > 0.93 else 1)
        if hasattr(k, "planet"):
            k.planet.rotation_euler = (0.3, 0, t * 0.05)
        if job["look"] == "clay":
            rr = random.Random(f)
            for m in k.cache.values():
                for n in m.node_tree.nodes:
                    if n.name == "boil":
                        n.inputs["Location"].default_value = (rr.random() * 0.25, rr.random() * 0.25, rr.random() * 0.25)
        # camera
        far, side, high, aim = base, 0.0, middle.z + 0.12, middle.copy(); aim.z -= 0.2 if actors else 0.05
        if move == "push": far *= lerp(1.12, 0.82, smooth(q))
        elif move == "pull": far *= lerp(0.72, 1.35, smooth(q)); high += q * 0.3
        elif move == "orbit": side = lerp(-0.55, 0.55, smooth(q))
        elif move == "crane": high += lerp(3.2, 0.1, smooth(q * 1.15)); far *= lerp(1.5, 0.95, smooth(q))
        elif move == "rise": high += lerp(-0.8, 1.7, smooth(q)); far *= lerp(0.9, 1.25, smooth(q))
        elif move == "low": high = 0.35; far *= lerp(1.0, 0.86, smooth(q))
        elif move == "follow" and actors: aim = actors[0].face_at(); aim.z -= 0.25; far *= 1.0
        elif move == "speaker" and actors:
            target = actors[live["by"] - 1] if live and live.get("by", 1) <= len(actors) else None; want = target.spot + Vector((0, 0, 1.4 * target.size)) if target else aim; close = 0.62 if len(actors) > 1 else 0.8; view = want if view is None else view.lerp(want, 0.55 if t - (live["at"] if live else 0) < 0.35 else 0.35); aim = Vector((view.x, middle.y, lerp(aim.z, view.z - 0.12, 0.9))); far = max(2.1 if tall else 1.9, base * close); high = aim.z + 0.12; side = (0.1 if aim.x > middle.x else -0.1) if len(actors) > 1 else 0
        if live and live["feel"] in ("secret", "crying", "menace", "suspense", "scared", "shocked"):
            far *= 1 - 0.1 * smooth((t - live["at"]) / 0.8)
        far *= 1 + 0.55 * (1 - smooth(t / 0.32)) if not index and not shot.get("still") else 1; shake = shot.get("shake", 0) + (0.5 if live and live["feel"] in ("angry", "scared", "shocked") else 0); wobble = lambda s: (math.sin(t * 2.1 + s) + math.sin(t * 3.7 + s * 2)) * 0.008 + math.sin(t * 31 + s * 5) * 0.012 * shake
        cam.location = (aim.x + math.sin(side) * far + wobble(1), aim.y - math.cos(side) * far, high + wobble(2)); cam.rotation_euler = (Vector((aim.x, aim.y, aim.z + (0 if tall else 0.05))) - cam.location).to_track_quat("-Z", "Y").to_euler(); cam.data.shift_y = -0.06 if tall else -0.02
        cam.data.dof.use_dof = job["quality"] != "draft" and bool(actors or goods); cam.data.dof.focus_distance = max(0.5, (aim - cam.location).length - 0.3); cam.data.dof.aperture_fstop = shot.get("blur", 1.8)
        if job.get("only") is not None and f not in job["only"]:
            continue
        s.render.filepath = str(Path(job["out"]) / f"f{f:05d}.jpg"); bpy.ops.render.render(write_still=True)
    return first_frame + round(seconds * 24)


if __name__ == "__main__":
    job = json.loads(Path((sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:])[0]).read_text()); FONT = job.get("font"); frame = 0
    for number, one in enumerate(job["shots"]):
        frame = draw_shot(job, number, one, frame); print(f"shot {number + 1} of {len(job['shots'])}", flush=True)
