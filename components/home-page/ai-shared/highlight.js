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

import styles from './highlight.module.css';

// Order matters: comments and strings are matched before the keywords inside them.
const TOKEN = new RegExp([
  '(\\/\\/.*|^\\s*#.*)',                                   // 1 comment or doc comment
  '("[^"]*")',                                              // 2 string
  '(@[a-z]\\w*:\\w+)',                                      // 3 annotation
  '(\\b[a-z]\\w*:[A-Z]\\w*\\b|\\b[A-Z][a-z]\\w*\\b)',        // 4 type
  '\\b(public|class|function|isolated|returns|resource|service|on|new|final|check|return|if|is|string|error|remote|private|type|record|foreach|in|from|where|select|transaction|commit|worker|wait|import|configurable|var|table|json|xml|decimal|int|boolean|readonly|group\\s+by|key(?=\\())\\b', // 5 keyword
].join('|'), 'g');

const KINDS = [null, 'comment', 'string', 'annotation', 'type', 'keyword'];

// Highlights one line of Ballerina source into React nodes. `theme` maps each token kind
// to a class name; the default is the light theme of the home page code panels.
export function highlightLine(line, theme = styles) {
  const parts = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > last) parts.push(line.slice(last, m.index));
    const group = m.findIndex((g, i) => i > 0 && g !== undefined);
    parts.push(<span key={m.index} className={theme[KINDS[group]]}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  parts.push(line.slice(last));
  return parts;
}
