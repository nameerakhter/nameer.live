import {
  birdParts,
  cowParts,
  giantHead,
  giantParts,
  treeParts,
} from './creatures'
import { DOG_FRAMES, dogParts } from './dog-figure'
import type { Vec } from './math'
import { runnerParts } from './runner-figure'
import { GIVE, KNEEL, RING, RUN_FRAMES, STAND, runPose } from './runner-poses'
import { type MeshData, type Part, meshParts } from './sdf'

export type Drawing = { name: string; mesh: MeshData; neck: Vec }

const drawRunner = (name: string, pose: Parameters<typeof runnerParts>[0]) => {
  const { parts, neck } = runnerParts(pose)
  send({ name, mesh: meshParts(parts), neck })
}

function send(drawing: Drawing) {
  const { mesh } = drawing
  self.postMessage(drawing, {
    transfer: [
      mesh.position.buffer,
      mesh.normal.buffer,
      mesh.color.buffer,
      mesh.part.buffer,
      mesh.index.buffer,
    ],
  })
}

const draw = (name: string, parts: Part[]) =>
  send({ name, mesh: meshParts(parts), neck: [0, 0, 0] })

STAND.forEach((pose, i) => drawRunner(`stand${i}`, pose))
RING.forEach((pose, i) => drawRunner(`ring${i}`, pose))
for (let i = 0; i < RUN_FRAMES; i++)
  drawRunner(`run${i}`, runPose(i / RUN_FRAMES))
draw('tree', treeParts())
for (let i = 0; i < 4; i++) draw(`bird${i}`, birdParts(i / 4))
draw('birdsit', birdParts(0, true))
draw('giant', giantParts())
draw('giantHead', giantHead())
drawRunner('kneel', KNEEL)
drawRunner('give', GIVE)
for (let i = 0; i < DOG_FRAMES; i++)
  draw(`dogrun${i}`, dogParts('run', i / DOG_FRAMES))
for (let i = 0; i < 2; i++) draw(`dogsit${i}`, dogParts('sit', 0.25 + i / 2))
draw('dogcurl', dogParts('curl', 0))
draw('cow', cowParts())
self.postMessage('done')
