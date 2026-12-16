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

import { highlightLine } from '../ai-shared/highlight';
import styles from './HeroSamples.module.css';

const FILE = 'delivery_agent.bal';

// An integration in one view: an HTTP service backed by an agent whose tools call
// backend APIs and bind each response to a declared type. Imports, configuration, and
// the Order and Shipment type definitions are omitted.
const CODE = `service /support on new http:Listener(8080) {
    resource function post chat(ai:ChatReqMessage request)
            returns ai:ChatRespMessage|error {
        string answer = check agent.run(request.message, request.sessionId);
        return {message: answer};
    }
}

final http:Client orderApi = check new (orderApiUrl);
final http:Client shipmentApi = check new (shipmentApiUrl);

final ai:Agent agent = check new (
    systemPrompt = {
        role: "Delivery assistant",
        instructions: "Track orders. Use the tools; never guess."
    },
    model = check new openai:ModelProvider(openAiApiKey, openai:GPT_4O_MINI),
    tools = [getOrder, getShipment]
);

# Gets an order with its status and shipment ID.
@ai:AgentTool
isolated function getOrder(string orderId) returns Order|error {
    return orderApi->/orders/[orderId];
}

# Gets the carrier and delivery estimate of a shipment.
@ai:AgentTool
isolated function getShipment(string shipmentId) returns Shipment|error {
    return shipmentApi->/shipments/[shipmentId];
}`;

// One block per source line. Wrapped lines get a hanging indent past the line's own
// indentation instead of restarting at the left edge.
function highlight(code) {
  return code.split('\n').map((line, i) => {
    const indent = line.length - line.trimStart().length;
    return (
      <span key={i} className={styles.line} style={{ '--indent': `${indent + 4}ch` }}>
        {highlightLine(line, styles)}{'\n'}
      </span>
    );
  });
}

export default function HeroSamples() {
  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <span className={styles.file}>{FILE}</span>
      </div>
      <pre className={styles.code} tabIndex={0} role="group" aria-label={`${FILE} code`}>
        <code>{highlight(CODE)}</code>
      </pre>
    </div>
  );
}
