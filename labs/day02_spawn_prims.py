# Copyright (c) 2026, Isaac Lab Learn contributors.
# SPDX-License-Identifier: BSD-3-Clause

"""Day 02 lab: spawn one rigid cube on a ground plane."""

import argparse

from isaaclab.app import AppLauncher


parser = argparse.ArgumentParser(description="Spawn the Day 02 cube scene.")
parser.add_argument("--steps", type=int, default=-1, help="Stop after this many simulation steps; negative runs forever.")
AppLauncher.add_app_launcher_args(parser)
args_cli = parser.parse_args()

app_launcher = AppLauncher(args_cli)
simulation_app = app_launcher.app

import isaaclab.sim as sim_utils


def design_scene():
    """Create the ground, light, and one rigid cube."""
    # Use a local cuboid as the ground so the lab does not depend on a remote USD asset.
    ground_cfg = sim_utils.CuboidCfg(
        size=(10.0, 10.0, 0.1),
        collision_props=sim_utils.CollisionPropertiesCfg(),
        visual_material=sim_utils.PreviewSurfaceCfg(diffuse_color=(0.18, 0.18, 0.18)),
    )
    ground_cfg.func("/World/Ground", ground_cfg, translation=(0.0, 0.0, -0.05))

    light_cfg = sim_utils.DistantLightCfg(intensity=3000.0, color=(0.75, 0.75, 0.75))
    light_cfg.func("/World/Light", light_cfg, translation=(1.0, 0.0, 5.0))

    sim_utils.create_prim("/World/Lab", "Xform")
    cube_cfg = sim_utils.CuboidCfg(
        size=(0.5, 0.5, 0.5),
        rigid_props=sim_utils.RigidBodyPropertiesCfg(),
        mass_props=sim_utils.MassPropertiesCfg(mass=1.0),
        collision_props=sim_utils.CollisionPropertiesCfg(),
        visual_material=sim_utils.PreviewSurfaceCfg(diffuse_color=(0.2, 0.8, 0.3)),
    )
    cube_cfg.func("/World/Lab/Cube", cube_cfg, translation=(0.0, 0.0, 1.5))


def main():
    """Run the simulation until the app is closed."""
    sim_cfg = sim_utils.SimulationCfg(dt=0.01, device=args_cli.device)
    sim = sim_utils.SimulationContext(sim_cfg)
    sim.set_camera_view([3.0, 3.0, 2.5], [0.0, 0.0, 0.5])

    design_scene()
    sim.reset()
    print("[INFO]: Day 02 scene is ready.")

    step_count = 0
    while simulation_app.is_running():
        sim.step()
        step_count += 1
        if args_cli.steps >= 0 and step_count >= args_cli.steps:
            break


if __name__ == "__main__":
    main()
    simulation_app.close()
