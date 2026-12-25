"""Run only in a fresh background Blender process with the test GLBs."""
from pathlib import Path
from math import radians
import sys
import bpy
from mathutils import Vector

assert bpy.app.background
folder = Path(sys.argv[-1]).resolve()
ends = {'club': 199, 'forward': 199, 'overhead': 239,
        'half': 199, 'reverse': 199, 'depth': 239, 'orbit': 799, 'foundry': 359, 'slack': 799, 'diabolo': 299,
        'water': 399, 'optics': 199, 'fabric': 299, 'bubbles': 399, 'pipes': 199, 'braid': 499, 'wind': 299}
for name in ends:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 100
    scene.render.fps_base = 1
    assert bpy.ops.import_scene.gltf(filepath=str(folder / (name + '.glb'))) == {'FINISHED'}
    objects = scene.objects
    scene.camera = next(o for o in objects if o.type == 'CAMERA')
    assert any(o.type == 'LIGHT' for o in objects)
    meshes = [o for o in objects if o.type == 'MESH']
    assert all(o.data.polygons and o.active_material for o in meshes)
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 900
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            view = area.spaces.active
            view.shading.color_type = 'MATERIAL'
            view.overlay.show_overlays = False
            view.region_3d.view_perspective = 'CAMERA'
    scene.frame_start = 0
    scene.frame_end = ends[name]
    scene.frame_set(0)
    if name == 'half':
        club = objects['club P']
        axis = Vector((0, 0, 1))
        for frame, direction in [(0, 1), (100, -1), (175, -1)]:
            scene.frame_set(frame)
            assert abs((club.matrix_world.to_quaternion() @ axis).z - direction) < 0.0001
    elif name == 'club':
        club, hand = objects['club P'], objects['hand H']
        for frame in range(201):
            scene.frame_set(frame)
            grip = club.matrix_world @ Vector((0, 0, -1.55))
            distance = (grip - hand.location).length
            if frame <= 46 or frame >= 110:
                assert distance < 0.0001
            if frame == 78:
                assert distance > 0.1
    elif name == 'overhead':
        for frame in range(241):
            scene.frame_set(frame)
            for i, prop in enumerate('ABC'):
                handle = objects['handle ' + prop].location
                assert abs((objects['poi ' + prop].location - handle).length - 0.36) < 0.0001
                elapsed = (frame - 30 - 40*i) % 240
                if elapsed % 120 >= 68:
                    hand = 'RL'[(i + elapsed // 120) % 2]
                    assert (handle - objects['hand ' + hand].location).length < 0.0001
    elif name in ['forward', 'reverse']:
        direction = 1 if name == 'forward' else -1
        handle, head, hand = (objects[key] for key in ['handle P', 'poi P', 'hand H'])
        for frame in range(201):
            scene.frame_set(frame)
            cord = head.location - handle.location
            assert abs(cord.length - 0.6) < 0.0001
            if frame == 46:
                launch = cord.copy()
                assert direction * launch.y > 0.42 and launch.z < -0.42
            if frame == 78:
                assert direction * cord.y > 0.42 and cord.z > 0.42
                assert (handle.location - hand.location).length > 0.1
            if frame == 110:
                assert (launch + cord).length < 0.0001
            if frame <= 46 or frame >= 110:
                assert (handle.location - hand.location).length < 0.0001
    elif name == 'depth':
        assert objects['Key light'].data.type == 'SUN'
        rose, ice = objects['Rose'], objects['Ice']
        assert rose.data.type == 'POINT' and rose.data.color.r > rose.data.color.b
        assert (rose.location - Vector((-0.75, -0.55, 1.6))).length < 0.0001
        assert ice.data.type == 'SPOT' and ice.data.color.b > ice.data.color.r
        assert abs(ice.data.spot_size - radians(76)) < 0.0001
        ray = ice.matrix_world.to_quaternion() @ Vector((0, 0, -1))
        assert ray.dot((Vector((0, 0, 2)) - ice.location).normalized()) > 0.99999
        ball = objects['ball A']
        assert (ball.location - Vector((0.55, -1.1, 1))).length < 0.0001
        initial = objects['mesh Hoop'].rotation_quaternion.copy()
        eye = scene.camera
        before = (ball.location - eye.location).length
        scene.frame_set(100)
        assert (ball.location - Vector((-0.55, 1.1, 1))).length < 0.0001
        assert (ball.location - eye.location).length > before
        assert initial.rotation_difference(objects['mesh Hoop'].rotation_quaternion).angle > 0.2
    elif name == 'diabolo':
        spool = objects['diabolo Spool']
        start = spool.location.copy()
        scene.frame_set(75)
        assert (spool.location - start).length > 0.4
        assert abs(sum((spool.location - objects['hand ' + side].location).length
                       for side in ['Left', 'Right']) - 1.86) < 0.0001
    elif name == 'water':
        stream = objects['stream12 East']
        start = stream.location.copy()
        scene.frame_set(35)
        assert (stream.location - start).length > 0.01
    elif name == 'optics':
        assert objects['Emitter Laser'].data.type == 'SPOT'
        assert objects['Emitter Lamp'].data.type == 'POINT'
        assert sum(o.name.startswith('beamOut') for o in meshes) == 9
    elif name == 'pipes':
        assert len(objects['pipe Bore'].data.polygons) >= 128
        scene.frame_set(50)
        assert abs(objects['ball Pearl'].location.y) < 0.001
    elif name == 'braid':
        assert sum(o.name.startswith('cord') for o in meshes) == 48
        scene.frame_set(220)
        start = objects['cord12 A'].location.copy()
        scene.frame_set(450)
        assert (start - objects['cord12 A'].location).length > 0.02
    elif name == 'wind':
        for item in ['scarf Veil', 'cotton Tuft']:
            keys = objects[item].data.shape_keys.key_blocks
            scene.frame_set(0)
            assert all(key.value == 0 for key in list(keys)[1:])
            scene.frame_set(70)
            assert any(key.value > 0.9 for key in list(keys)[1:])
            assert any((v.co - w.co).length > 0.001 for v, w in zip(keys[0].data, keys[7].data))
    elif name == 'fabric':
        for item in ['scarf Silk', 'paper Sheet']:
            start = objects[item].location.copy()
            scene.frame_set(67)
            assert (objects[item].location - start).length > 0.1
            scene.frame_set(0)
    elif name == 'bubbles':
        assert sum(o.name.startswith('bubble ') for o in meshes) == 3
        assert objects['Emitter Coils'].data.type == 'POINT'
    elif name == 'slack':
        links = [objects[f'cord{i} P'] for i in range(24)]
        for frame in [25, 45, 60]:
            scene.frame_set(frame)
            end = objects['hand R'].matrix_world.translation
            directions = []
            for link in links:
                # glTF's local Y axis becomes Z in Blender.
                start = link.matrix_world @ Vector((0, 0, -1))
                assert (start - end).length < 0.00001
                end = link.matrix_world @ Vector((0, 0, 1))
                assert abs((end - start).length - 0.6 / len(links)) < 0.00001
                directions.append((end - start).normalized())
            assert (end - objects['poi P'].matrix_world.translation).length < 0.00001
            angles = [a.angle(b) for a, b in zip(directions, directions[1:])]
            if frame == 60:
                assert max(angles) < 0.001
            else:
                assert sum(angle > 0.02 for angle in angles) >= 8
    elif name == 'foundry':
        balls = [o for o in meshes if o.name.startswith('ball ')]
        poi = [o for o in meshes if o.name.startswith('poi ')]
        assert len(balls) == 48 and len(poi) == 16
        assert sum(o.name.startswith('cord') for o in meshes) == 32
        initial = [o.location.copy() for o in balls + poi]
        scene.frame_set(53)
        assert all((o.location - start).length > 0.01 for o, start in zip(balls + poi, initial))
    else:
        assert sum(o.name.startswith('cord') for o in meshes) == 4
        head = next(o for o in meshes if o.name.startswith('poi '))
        start = head.location.copy()
        scene.frame_set(35)
        assert (head.location - start).length > 0.1
    scene.frame_set(0)
    print(name, len(meshes), 'animated scene verified')
    bpy.ops.wm.save_as_mainfile(filepath=str(folder / (name + '.blend')))
