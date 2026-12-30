---
layout: ballerina-why-ballerina-left-nav-pages-swanlake
title: Graphical
description: Every program is also a sequence diagram, and both are views of one source. Edit either and the other updates.
keywords: ballerina, programming language, sequence diagram, graphical, diagram editor, why ballerina
permalink: /why-ballerina/graphical/
active: graphical
intro: Every program is also a sequence diagram, and both are views of one source. Edit either and the other updates.
---

In today’s cloud era, you need technologies that can model distributed systems in a more developer-friendly way. The feature-rich development experience of the [Ballerina Visual Studio code extension](https://marketplace.visualstudio.com/items?itemName=WSO2.ballerina) brings in graphical representations for designing and editing your services, modeling how concurrent execution flows and how multiple actors interact with each other, and mapping the data conversions within your applications.

Ballerina provides the flexibility of a general-purpose language with the capabilities to model and visualize solutions based on higher-level abstractions derived from the graphical representations provided by its developer tooling features as described below.

## Service Designers

The interactive visual interfaces provided by the Ballerina VS Code extension enable the [designing and developing of HTTP and GraphQL services](https://choreolabs.com/ballerina/vscode/docs/design-the-services/) via graphical representations with a limited understanding of the underlying syntax and configurations.

## Sequence Diagram and Flow Diagram

The [Ballerina Visualizer](/learn/vs-code-extension/implement-the-code/ballerina-visualizer-view/) provided by the Ballerina VS Code extension allows you to visualize a program written in Ballerina, as a sequence diagram or a flow diagram. The diagram will display the logic and network interaction of a function or a service resource. You can view and edit these diagrams using the Ballerina VS Code extension.

## Data Mapper

The Ballerina VS Code extension supports [creating and updating the data mappings](/learn/vs-code-extension/implement-the-code/data-mapper/) to convert data between the corresponding input and output types. The user interface eases performing data integration, migration, and transformation elements of the data mapping process via the graphical representation of the source code.

## One source, two views

The Ballerina VS Code extension renders a function or a service resource as a sequence diagram. The diagram is not a separate model: it is generated from the code, and edits made in the diagram are written back to the same source file. [LINK: add a screenshot of the code beside its diagram]

```ballerina
import ballerina/http;

final http:Client inventory = check new ("http://localhost:9090");

service /orders on new http:Listener(8080) {
    resource function get [string id]() returns json|error {
        // In the diagram: client -> this resource -> inventory -> back to the client.
        return inventory->get("/stock/" + id);
    }
}
```

Because the diagram is a view of the code, it cannot drift out of date, and a reviewer can read the interaction without reading every line.

## Related

- [Cloud native](/why-ballerina/cloud-native/)
- [Data oriented](/why-ballerina/data-oriented/)
- [Flexibly typed](/why-ballerina/flexibly-typed/)
- [Concurrent and durable](/why-ballerina/concurrent/)
- [AI built in](/why-ballerina/ai-built-in/)

## Learn more

- [Ballerina by Example](https://ballerina.io/learn/by-example/)
- [Language specification](https://ballerina.io/spec/lang/) [LINK: confirm specification URL]
