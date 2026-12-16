/**
 * Copyright (c) 2026, WSO2 LLC (http://www.wso2.com) All Rights Reserved.
 *
 * WSO2 LLC licenses this file to you under the Apache License,
 * Version 2.0 (the "License"); you may not use this file except
 * in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied. See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

import * as React from 'react';
import { Row, Col, Container } from 'react-bootstrap';
import { BsBoxes, BsDiagram3, BsLightningCharge, BsPlug, BsRobot, BsServer } from 'react-icons/bs';

import styles from './WhatYouCanBuild.module.css';

const KINDS = [
  { icon: BsServer, title: 'APIs and microservices', text: 'Build scalable REST, GraphQL, gRPC, and WebSocket services.' },
  { icon: BsPlug, title: 'Enterprise integrations', text: 'Connect applications, databases, APIs, files, and business systems.' },
  { icon: BsLightningCharge, title: 'Event-driven applications', text: 'React to events and build messaging-driven applications.' },
  { icon: BsDiagram3, title: 'Durable workflows', text: 'Coordinate long-running processes with persistent execution and human interaction.' },
  { icon: BsRobot, title: 'AI agents', text: 'Build intelligent applications that reason, access data, and execute actions.' },
  { icon: BsBoxes, title: 'MCP and agent services', text: 'Connect AI ecosystems with enterprise capabilities through open protocols.' },
];

export default function WhatYouCanBuild(props) {

  return (
    <Col sm={12}>
      <Container>
        {/* Heading beside the list, unlike the full-width grid of "Why Ballerina" above,
            so the two six-item sections read as different things. */}
        <Row className={styles.layout}>
          <Col xs={12} lg={5}>
            <p className={styles.eyebrow}>What you can build</p>
            <h2 id="what-you-can-build" className={`section ${styles.heading}`}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="30"
                height="30"
                fill="currentColor"
                className="bi bi-link-45deg mdButton pe-2"
                viewBox="0 0 16 16"
                onClick={(e) => props.getLink(e.target, 'what-you-can-build')}
              >
                <path d="M4.715 6.542 3.343 7.914a3 3 0 1 0 4.243 4.243l1.828-1.829A3 3 0 0 0 8.586 5.5L8 6.086a1.002 1.002 0 0 0-.154.199 2 2 0 0 1 .861 3.337L6.88 11.45a2 2 0 1 1-2.83-2.83l.793-.792a4.018 4.018 0 0 1-.128-1.287z" />
                <path d="M6.586 4.672A3 3 0 0 0 7.414 9.5l.775-.776a2 2 0 0 1-.896-3.346L9.12 3.55a2 2 0 1 1 2.83 2.83l-.793.792c.112.42.155.855.128 1.287l1.372-1.372a3 3 0 1 0-4.243-4.243L6.586 4.672z" />
              </svg>
              One language for everything that connects your systems.
            </h2>
          </Col>
          <Col xs={12} lg={7}>
            <ul className={styles.grid}>
              {KINDS.map(({ icon: Icon, title, text }) => (
                <li className={styles.item} key={title}>
                  <span className={styles.icon} aria-hidden="true"><Icon /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          </Col>
        </Row>
      </Container>
    </Col>
  );
}
