"""Cross-check exported grip geometry against the editable score in a fresh Blender."""
from pathlib import Path
import json
import sys
import bpy
from mathutils import Vector

assert bpy.app.background
grid = '--directions' in sys.argv
turns = '--turns' in sys.argv
files = sorted(Path(sys.argv[-1]).resolve().glob('*/*.glb' if grid else '*.glb'))
assert len(files) == (164 if grid else 33 if turns else 66)
count = 0
for path in files:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 100
    scene.render.fps_base = 1
    assert bpy.ops.import_scene.gltf(filepath=str(path)) == {'FINISHED'}
    objects = scene.objects
    rows = json.loads(path.with_suffix('.json').read_text())
    period = round(rows[0][2]['duration'] * 100)
    if turns:
        head = objects['head Body']
        scene.frame_set(0)
        first = head.location.copy()
        scene.frame_set(period)
        assert (head.location - first).length < 0.0001
        if rows[0][2]['turn'] != 'pirouette':
            scene.frame_set(round(100 * (rows[0][2]['begin'] + rows[0][2]['span']/2)))
            assert head.location.z < first.z
    for kind, label, toss in rows:
        if kind != 'toss':
            continue
        count += 1
        prop, _, data = next(row for row in rows if row[1] == label)
        obj = objects[f'{prop} {label}']
        start = round(toss['at'] * 100)
        air = round(toss['flight'] * 100)
        directions = []
        for tick, hand in [(start, toss['from']), (start + air, toss['to'])]:
            scene.frame_set(tick % period)
            palm = objects['hand ' + hand].location
            if prop == 'ball':
                handle = obj.location
            elif prop == 'poi':
                handle = objects['handle ' + label].location
                assert abs((obj.location - handle).length - data['length']) < 0.0001
            else:
                radius = data['radius']
                scale = 1.55 if prop == 'club' else 1 - data['thickness'] / (2 * radius)
                handle = obj.matrix_world @ Vector((0, 0, -scale))
                if prop == 'ring':
                    normal = obj.matrix_world.to_quaternion() @ Vector((0, -1, 0))
                    if data['plane'] == 'side':
                        assert normal.x > 0.99999
                    else:
                        assert normal.y < -0.99999
            assert (handle - palm).length < 0.0001, (path, label, tick)
            if prop != 'ball':
                directions.append((obj.location - handle).normalized())
        if directions:
            expected = 1 if data['turns'] % 1 == 0 else -1
            assert abs(directions[0].dot(directions[1]) - expected) < 0.0001
print(len(files), 'imports and', count, 'throw pairs verified')
