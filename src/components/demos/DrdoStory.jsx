import React from 'react';
import { StorySection } from '../StoryLayout';
import StoryBrief from '../StoryBrief';
import DrdoSimulation from '../DrdoSimulation';

const EARLY_TASKS = [
  ['Task 1', 'Sensor data viewer', 'Read a data file and step through it in a small app'],
  ['Task 2', 'Real-world mapping', 'Latitude and longitude plotted on a map'],
  ['Task 3', 'Colour-coded sensors', 'Readings sorted into three colour levels'],
  ['Task 4', 'Coordinate dot grid', 'A grid of geographic points'],
  ['Task 5', 'Radiation heatmap', 'Simulated radiation shown as a contour map']
];

const FLIGHT_TASKS = [
  ['Task 6', 'Airplane path simulation', 'One aircraft in each of four areas, zig-zag routes'],
  ['Task 7', 'Radial colour mapping', 'Circular zones on a 2 × 1 km grid'],
  ['Task 8', 'Zone alert system', 'Alert on entry, then live re-routing and speed control']
];

export default function DrdoStory() {
  return (
    <>
      <StorySection chapter="Data viewer" num="DRDO · Jun–Jul 2025" className="story-intro">
        <h1>Four aircraft and one red line</h1>
        <p className="story-lede">
          Project intern at Defence Laboratory, Jodhpur (June–July 2025). Built real-time UAV
          flight-path simulations in MATLAB App Designer with monitoring logic that flags routes
          entering restricted zones.
        </p>
        <StoryBrief
          problem="Monitoring multiple UAVs over a 2 × 1 km airspace requires immediate detection and coordinated re-routing when a restricted boundary is breached."
          architecture="8 progressive MATLAB R2025a / App Designer (classdef OOP) modules with timer()-driven flight paths, concentric safety zones (0.2 / 0.15 / 0.1 km), and emergency intercept routing."
          proof="Delivered all 8 simulation & geospatial visualization tasks at DLJ-DRDO under Scientist 'E' Mr. Vivek Bhatnagar, plus an interactive browser rebuild below."
        />

        <div className="story-two story-stage">
          <div className="card">
            <span className="mono mu">DEFENDER VIEW</span>
            <p className="story-why" style={{ marginTop: '8px' }}>
              Spot the intrusion, raise the alert, and respond.
            </p>
          </div>
          <div className="card">
            <span className="mono mu">ATTACKER VIEW</span>
            <p className="story-why" style={{ marginTop: '8px' }}>
              One aircraft crosses into the restricted zone.
            </p>
          </div>
        </div>
      </StorySection>

      <StorySection chapter="Map & Heatmap" num="Chapter 1">
        <h2>From data viewer to radiation heatmap</h2>
        <p className="story-why">
          The work progressed through eight tasks in MATLAB App Designer—starting with stepping
          through a raw sensor data file, plotting coordinates on a map, and building up to a
          simulated radiation contour heatmap.
        </p>

        <div className="tasks story-stage">
          {EARLY_TASKS.map(([num, title, desc]) => (
            <div key={num}>
              <span className="mono">{num}</span>
              <b>{title}</b>
              <small>{desc}</small>
            </div>
          ))}
        </div>
      </StorySection>

      <StorySection chapter="Four-aircraft alert" num="Chapter 2">
        <h2>Four aircraft, one red boundary</h2>
        <p className="story-why">
          Four aircraft fly zig-zag routes across a 2 × 1 km grid. When the first one reaches the
          red boundary, an alert triggers and the other three leave their routes and head straight
          for the zone, with live re-routing and speed control.
        </p>

        <div className="tasks story-stage" style={{ marginBottom: '22px' }}>
          {FLIGHT_TASKS.map(([num, title, desc]) => (
            <div key={num}>
              <span className="mono">{num}</span>
              <b>{title}</b>
              <small>{desc}</small>
            </div>
          ))}
        </div>

        <figure className="story-stage">
          <video
            controls
            muted
            loop
            playsInline
            preload="none"
            poster="/a/drdo.webp"
            src="/a/drdo.mp4"
          />
          <figcaption>My MATLAB App Designer build, screen recording</figcaption>
        </figure>
      </StorySection>

      <StorySection chapter="Simulation" num="Chapter 3">
        <h2>Interactive browser simulation</h2>
        <p className="story-why">
          Rebuilt for the browser using the same 2 × 1 km grid and radial zone thresholds (red 0.1,
          orange 0.15, green 0.2). Press Start to watch all four aircraft fly until the first crosses
          into the red zone.
        </p>

        <div className="story-stage">
          <DrdoSimulation />
        </div>
      </StorySection>
    </>
  );
}
