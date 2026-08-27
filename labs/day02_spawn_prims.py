# Copyright (c) 2026, Isaac Lab Learn contributors.
# SPDX-License-Identifier: BSD-3-Clause

"""Day 02 实验：创建地面、灯光和一个会自由下落的刚体方块。"""

import argparse

from isaaclab.app import AppLauncher


# 先定义脚本自己的参数，再让 AppLauncher 把 --device、--viz 等通用参数加入解析器。
parser = argparse.ArgumentParser(description="Spawn the Day 02 cube scene.")
# 默认值 -1 表示一直运行；测试时可传入 --steps 5，让程序执行 5 步后自动退出。
parser.add_argument(
    "--steps", type=int, default=-1, help="Stop after this many simulation steps; negative runs forever."
)
AppLauncher.add_app_launcher_args(parser)
args_cli = parser.parse_args()

# 必须先启动 SimulationApp，之后才能安全导入大部分 Isaac Sim / Isaac Lab 仿真模块。
app_launcher = AppLauncher(args_cli)
simulation_app = app_launcher.app

# 这个 import 刻意放在 AppLauncher 后面，原因与 Day 01 的 create_empty.py 相同。
import isaaclab.sim as sim_utils


def design_scene():
    """在 USD Stage 中创建地面、灯光和一个刚体方块。"""

    # ---------------------------------------------------------------------
    # 地面 Prim：/World/Ground
    # ---------------------------------------------------------------------
    # 这里使用一个很扁的 Cuboid 作为地面，避免依赖网络上的 GroundPlane USD 文件。
    ground_cfg = sim_utils.CuboidCfg(
        # size 的单位是米 [m]，分别表示 x、y、z 三个方向的完整尺寸。
        size=(10.0, 10.0, 0.1),
        # collision_props 给 Prim 添加碰撞形状，否则方块会直接穿过地面。
        collision_props=sim_utils.CollisionPropertiesCfg(),
        # PreviewSurfaceCfg 只控制视觉外观；RGB 分量范围是 0.0 到 1.0。
        visual_material=sim_utils.PreviewSurfaceCfg(diffuse_color=(0.18, 0.18, 0.18)),
    )
    # 地面没有 rigid_props，因此它不是会被重力推动的动态刚体，而是静态碰撞体。
    # 地面厚 0.1 m，把中心放在 z=-0.05 m 后，它的上表面正好位于 z=0。
    ground_cfg.func("/World/Ground", ground_cfg, translation=(0.0, 0.0, -0.05))

    # ---------------------------------------------------------------------
    # 灯光 Prim：/World/Light
    # ---------------------------------------------------------------------
    # DistantLight 类似距离无限远的平行光。intensity 控制亮度，color 控制光的 RGB 颜色。
    light_cfg = sim_utils.DistantLightCfg(intensity=3000.0, color=(0.75, 0.75, 0.75))
    light_cfg.func("/World/Light", light_cfg, translation=(1.0, 0.0, 5.0))

    # ---------------------------------------------------------------------
    # 方块 Prim：/World/Lab/Cube
    # ---------------------------------------------------------------------
    # Xform Prim 本身没有几何形状，主要用于组织场景层级。
    # 创建它之后，Cube 就可以作为子 Prim 放在 /World/Lab 下面。
    sim_utils.create_prim("/World/Lab", "Xform")

    cube_cfg = sim_utils.CuboidCfg(
        # 创建一个边长 0.5 m 的方块。
        size=(0.5, 0.5, 0.5),
        # rigid_props 给方块添加刚体属性。
        # 有了它，PhysX 才会计算重力、速度、姿态和碰撞后的运动。
        rigid_props=sim_utils.RigidBodyPropertiesCfg(),
        # mass_props 设置质量 [kg]。这里的方块质量为 1 kg。
        # 没有手动指定惯量时，仿真器会根据几何形状和质量计算惯量。
        mass_props=sim_utils.MassPropertiesCfg(mass=1.0),
        # collision_props 添加碰撞形状，让方块能够接触并停在地面上。
        # rigid_props 决定“会不会运动”，collision_props 决定“能不能碰撞”。
        collision_props=sim_utils.CollisionPropertiesCfg(),
        # 设置方块的显示颜色为绿色；它不会改变质量或碰撞行为。
        visual_material=sim_utils.PreviewSurfaceCfg(diffuse_color=(0.2, 0.8, 0.3)),
    )
    # cfg 负责描述“生成什么”，cfg.func 负责决定“生成在哪里”。
    # translation 的单位是米 [m]。z=1.5 表示方块中心从地面上方 1.5 m 处释放。
    cube_cfg.func("/World/Lab/Cube", cube_cfg, translation=(0.0, 0.0, 1.5))


def main():
    """启动仿真并不断推进物理时间。"""
    # dt=0.01 表示每次 sim.step() 推进 0.01 个仿真秒，即 100 Hz 的物理步频率。
    # device 来自命令行参数，例如 cuda:0 或 cpu。
    sim_cfg = sim_utils.SimulationCfg(dt=0.01, device=args_cli.device)
    sim = sim_utils.SimulationContext(sim_cfg)
    # 第一个向量是相机位置，第二个向量是相机看向的目标点，单位均为米 [m]。
    sim.set_camera_view([3.0, 3.0, 2.5], [0.0, 0.0, 0.5])

    # 场景结构应当在 reset() 前创建。reset() 会初始化刚体和碰撞体的物理句柄。
    design_scene()
    sim.reset()
    print("[INFO]: Day 02 scene is ready.")

    step_count = 0
    while simulation_app.is_running():
        # 每调用一次 step()，物理世界向前推进 dt=0.01 秒。
        sim.step()
        step_count += 1
        # --steps 仅用于自动化测试；正常学习时保持默认值 -1，直到手动关闭窗口。
        if args_cli.steps >= 0 and step_count >= args_cli.steps:
            break


if __name__ == "__main__":
    main()
    # 主循环结束后显式关闭 SimulationApp，释放仿真与渲染资源。
    simulation_app.close()
