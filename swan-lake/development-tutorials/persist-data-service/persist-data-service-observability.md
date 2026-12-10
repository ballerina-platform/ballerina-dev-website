---
layout: ballerina-persist-documentation-left-nav-pages-swanlake
title: Observability
description: The section lists the metrics and traces that a persist data service reports, and shows how to build dashboard panels from them.
keywords: ballerina, programming language, persist, data service, observability, metrics, tracing, opentelemetry, prometheus, dashboard
permalink: /learn/persist-data-service/persist-data-service-observability/
active: persist_data_service_observability
intro: A data service is an ordinary Ballerina service, so it reports metrics and traces through Ballerina observability without any change to the generated code. This section shows how to turn observability on, lists what is reported, and shows the queries behind a set of dashboard panels.
---

## Turn on observability

1. Add the build option to the `Ballerina.toml` file. A package created with `bal new` already has it.

    ```toml
    [build-options]
    observabilityIncluded = true
    ```

2. Select the reporter in the `Config.toml` file. The OpenTelemetry reporter is bundled with the distribution from Swan Lake Update 14, so it needs no import.

    ```toml
    [ballerina.observe]
    metricsEnabled = true
    metricsReporter = "otel"
    tracingEnabled = true
    tracingProvider = "otel"

    [ballerina.otel]
    metricsEndpoint = "http://localhost:4317"
    tracesEndpoint = "http://localhost:4317"
    metricsServiceName = "hr-data-service"
    ```

The service then exports metrics and traces over OTLP to the endpoint, which is typically an OpenTelemetry Collector that forwards them to Prometheus, Jaeger, or another backend. For the Collector setup and the other settings, see [Observe metrics and tracing using OpenTelemetry](/learn/supported-observability-tools-and-platforms/opentelemetry/).

### Scrape the metrics with Prometheus

To let Prometheus scrape the service directly, use the [Prometheus extension](/learn/supported-observability-tools-and-platforms/prometheus/). Add the following import to a `.bal` file of the package, outside the `generated` directory, such as a new `observability.bal` file.

```ballerina
import ballerinax/prometheus as _;
```

Then select the reporter and the port of the metrics endpoint in the `Config.toml` file.

```toml
[ballerina.observe]
metricsEnabled = true
metricsReporter = "prometheus"

[ballerinax.prometheus]
port = 9797
```

The metric names then differ slightly, as described in [Names with the Prometheus extension](#names-with-the-prometheus-extension).

## What is observed

Each request passes through three layers, and each layer is counted and timed separately.

| Layer          | What it is | How to select it |
|----------------|------------|------------------|
| Service        | A resource of the generated HTTP service, or a field of the generated GraphQL service | `src.object.name` is the base path of the service, `/api` or `/graphql` by default |
| Client API     | A call from the service to the generated persist client | `src.client.resource` is `true` |
| Database       | A call from the persist client to the database connector | `src.object.name` is the client of the connector, such as `ballerinax/mysql/Client` |

Every observation also carries the tags of the resource that started the work, `entrypoint.function.name` and `entrypoint.resource.accessor`. These let you attribute client API calls and database calls to a resource of the service. For all the common tags, see [Common tags in metrics and traces](/learn/overview-of-ballerina-observability/#common-tags-in-metrics-and-traces).

> **Info:** Metric backends replace the `.` in a tag name with `_`. For example, `src.object.name` becomes the label `src_object_name` in Prometheus. The queries in this section use the Prometheus form.

## Request metrics

The following metrics are reported for every layer.

| Metric                             | Type    | Description |
|------------------------------------|---------|-------------|
| `requests_total`                   | Counter | The number of calls. |
| `response_time_nanoseconds_total`  | Counter | The total time taken by the calls, in nanoseconds. Divide it by `requests_total` to get the mean response time. |
| `response_time_seconds`            | Gauge   | The time taken by the latest call. |
| `inprogress_requests`              | Gauge   | The number of calls in progress. |
| `response_errors_total`            | Counter | The number of responses of the service with an error status code. |

The tags below are the ones a data service dashboard uses most.

| Tag                             | Added to                | Value |
|---------------------------------|-------------------------|-------|
| `http.method`                   | Service                 | The HTTP method, such as `GET`. |
| `http.url`                      | Service                 | The path template of the resource, such as `/api/employees/{id}`. Key values are not included, so the number of series does not grow with the data. |
| `http.status_code_group`        | Service                 | The class of the status code: `2xx`, `4xx`, or `5xx`. The exact status code is in the trace. |
| `src.function.name`             | Client API, database    | For the client API, the accessor and the entity, such as `$get$employees` for a page and `$get$employees$^` for a read by key. For the database, the method: `query`, `queryRow`, `execute`, or `batchExecute`. |
| `error`                         | Client API, database    | `true` when the call returned an error. A read by key that finds no record is counted here. |
| `entrypoint.function.name`      | All                     | The resource path of the resource that started the work. A path parameter is shown as `^`, such as `/employees/^`. |
| `entrypoint.resource.accessor`  | All                     | The accessor of that resource, such as `get`. |

### What is not reported

* A request that is rejected before it reaches a resource, such as one with an invalid query parameter, an invalid body, or an unknown path, is not counted in these metrics. To count such requests, turn on the [access logs](/learn/by-example/http-access-logs/) of the HTTP listener with `accessLogConfig` in the `[ballerina.http]` table of the `Config.toml` file.
* The SQL statement and the table name are not reported, in metrics or in traces. Use the function name of the client API to tell the entities apart.

## Connection pool metrics

The SQL data stores report the state of the connection pool. These metrics carry the tags `pool_name`, `db_name`, `db_host`, and `db_port`.

| Metric                                      | Type    | Description |
|---------------------------------------------|---------|-------------|
| `sql_pool_active_connections`               | Gauge   | Connections in use. |
| `sql_pool_idle_connections`                 | Gauge   | Idle connections. |
| `sql_pool_total_connections`                | Gauge   | Connections in use and idle. |
| `sql_pool_pending_requests`                 | Gauge   | Callers waiting for a connection. |
| `sql_pool_max_connections`                  | Gauge   | The maximum size of the pool. |
| `sql_pool_min_connections`                  | Gauge   | The minimum number of idle connections. |
| `sql_pool_utilization_ratio`                | Gauge   | Connections in use divided by the maximum size. |
| `sql_pool_initialization_time_seconds`      | Gauge   | The time taken to create the pool. |
| `sql_connection_acquisition_time_seconds`   | Gauge   | The time the latest caller waited for a connection. |
| `sql_connection_usage_time_seconds`         | Gauge   | The time the latest connection was out of the pool. |
| `sql_connection_creation_time_seconds`      | Gauge   | The time taken to open the latest new connection. |
| `sql_connection_timeout_total`              | Counter | The number of callers that timed out waiting for a connection. It is reported after the first timeout. |

## Build dashboard panels

The panels below are from the HR data service of the [Data service overview](/learn/persist-data-service-overview/#generate-and-run-a-data-service), on MySQL with 20,000 employees. A test client ran five phases against it: a steady mix of requests, a burst of 60 concurrent clients, heavy reads of relations, a spike of failing requests, and a recovery. The queries are in PromQL and work in Grafana as they are.

### Request rate and errors

```
sum by (http_status_code_group) (
  rate(requests_total{src_object_name="/api", http_url!=""}[1m])
)
```

![Requests per second of a data service by status group](/learn/images/persist-data-service-request-rate.png "Requests per second by status group")

The `4xx` line rises in the error spike, where the client reads records that do not exist and creates records that already exist. To chart one resource, add `http_url="/api/employees/{id}"` and `http_method="GET"` to the selector.

### Mean response time

```
sum(rate(response_time_nanoseconds_total{src_object_name="/api", http_url!=""}[1m]))
  / sum(rate(requests_total{src_object_name="/api", http_url!=""}[1m]))
  / 1e6
```

![Mean response time of a data service in milliseconds](/learn/images/persist-data-service-mean-response-time.png "Mean response time in milliseconds")

Group both sides by `http_method` and `http_url` to compare the resources.

### Database calls per request

A resource that reads a relation makes one database call for the entity and further calls for the related records. This ratio shows how many database calls a request costs, and it rises when requests fan out over a to-many relation.

```
sum(rate(requests_total{src_object_name="ballerinax/mysql/Client"}[1m]))
  / sum(rate(requests_total{src_object_name="/api", http_url!=""}[1m]))
```

![Database calls per request of a data service](/learn/images/persist-data-service-sql-calls-per-request.png "Database calls per request")

The ratio jumps in the heavy reads phase, where pages of 100 employees include their assignments. To get the ratio for each resource, group both sides by the entry point tags.

```
sum by (entrypoint_resource_accessor, entrypoint_function_name) (
  rate(requests_total{src_object_name="ballerinax/mysql/Client"}[5m])
)
  / sum by (entrypoint_resource_accessor, entrypoint_function_name) (
  rate(requests_total{src_object_name="/api", http_url!=""}[5m])
)
```

### Connection pool

```
sql_pool_active_connections
sql_pool_idle_connections
sql_pool_pending_requests
```

![Active and idle connections and waiting callers of the connection pool](/learn/images/persist-data-service-pool-connections.png "Connections in the pool")

During the burst, all 15 connections of the pool are in use at times, and up to 7 callers wait for one. A pool that stays in this state is too small for the load, or the queries hold connections for too long.

```
sql_pool_utilization_ratio
```

![Utilization of the connection pool](/learn/images/persist-data-service-pool-utilisation.png "Pool utilization")

For an alert, use `sql_pool_pending_requests > 0` over a few minutes, or an increase of `sql_connection_timeout_total`.

## GraphQL data services

A GraphQL data service reports the same metrics, with the following differences.

* Every request is a `POST` to the path of the service. A field that fails, such as a read of a record that does not exist, returns its error in a response with status `200`. Only a document that cannot be parsed or validated returns `400`. Use the `graphql_service_errors` tag instead of the status group to find failing requests.

    ```
    sum by (graphql_service_operation_type, graphql_service_errors) (
      rate(requests_total{src_object_name="GraphQL Service"}[1m])
    )
    ```

    ![Requests per second of a GraphQL data service by outcome](/learn/images/persist-data-service-graphql-request-rate.png "Requests per second of a GraphQL data service")

* The query and mutation fields of the service are observed as functions of the service. Select them with `src_object_name="/graphql"`, and group by `src_resource_path` for queries and by `src_function_name` for mutations.
* The entry point of every call is the GraphQL request itself, so client API calls and database calls cannot be attributed to a query or mutation field.
* Each field of each returned object is observed as a call. A response with many records therefore produces many observations, and the service reports more series than an HTTP data service for the same model.

| Tag                                | Value |
|------------------------------------|-------|
| `graphql_service_operation_type`   | `query` or `mutation`. |
| `graphql_service_operation_name`   | The name of the operation, or `anonymous`. |
| `graphql_service_errors`           | `graphql_service_parsing_error`, `graphql_service_validation_error`, or `graphql_service_execution_error`. Absent when the request has no error. |

## Traces

With tracing turned on, an HTTP data service reports one span for the resource, one for each client API call, and one for each database call. The spans carry the common tags and the position of the call in the source. The span of the resource also has the exact status code in the `http.status_code` tag.

A trace is the quickest way to see how a single request spent its time, such as how many database calls a read with a relation made.

## Names with the Prometheus extension

When the metrics are scraped through the Prometheus extension instead of being exported over OTLP, the following differ.

* Counters and gauges have the suffix `_value`. For example, `requests_total` is `requests_total_value`, and `sql_pool_active_connections` is `sql_pool_active_connections_value`.
* Some characters in a tag value, such as `{`, `}`, `$`, `^`, and `-`, are replaced with `_`. For example, `http_url` is `/api/employees/_id_`, and the function name of the client API is `_get_employees__`.
* `response_time_seconds` and the three `sql_connection_*_time_seconds` metrics are also reported as summaries with `quantile` and `timeWindow` tags, along with `_mean`, `_max`, `_min`, and `_stdDev` gauges. The response time summaries cover the last 10 seconds, 1 minute, and 5 minutes, and the connection summaries cover the last 10 minutes.

    ```
    response_time_seconds{http_url="/api/employees/_id_", http_method="GET",
      http_status_code_group="2xx", timeWindow="10000", quantile="0.99"}
    ```
