---
layout: ballerina-persist-documentation-left-nav-pages-swanlake
title: Configuration and tuning
description: The section describes the runtime settings, authentication, and tuning of a persist data service.
keywords: ballerina, programming language, persist, data service, configuration, authentication, scopes, cors, tls, performance, tuning
permalink: /learn/persist-data-service/persist-data-service-configuration/
active: persist_data_service_configuration
intro: A data service reads its runtime settings, such as the port, page sizes, CORS, and authentication providers, from the `Config.toml` file. This section describes the settings, how to secure the service, and how to tune it.
---

A data service has two kinds of settings:

* Generation settings, such as the protocol, the base path, and whether the service requires credentials, are in the `Ballerina.toml` file. Changing one regenerates the service. See [Configure the data service in `Ballerina.toml`](/learn/persist-data-service-cli-tool/#configure-the-data-service-in-ballerinatoml).
* Runtime settings are in the `[dataserviceConfig]` table of the `Config.toml` file, next to the database connection. Changing one takes effect when the service restarts.

## Runtime settings

```toml
[dataserviceConfig]
port = 8080
pageSize = 20
maxPageSize = 500

[dataserviceConfig.serviceConfig.cors]
allowOrigins = ["https://app.example.com"]

[dataserviceConfig.listenerConfig.secureSocket.key]
certFile = "/path/to/public.crt"
keyFile = "/path/to/private.key"
```

| Setting                                         | Default | Description |
|-------------------------------------------------|---------|-------------|
| `port`                                          | `9090`  | The port of the listener. |
| `pageSize`                                      | `100`   | The number of records in a page when the request gives no size. It must be between `1` and `maxPageSize`. |
| `maxPageSize`                                   | `1000`  | The largest page, and the most records that one create can hold. |
| `listenerConfig`                                | The `ballerina/http` or `ballerina/graphql` defaults | Other listener settings, such as TLS in `secureSocket` and timeouts. |
| `serviceConfig.cors`                            | No cross-origin request | The CORS settings, such as `allowOrigins`, for a browser application on another origin. |
| `serviceConfig.auth`                            | None    | The authentication providers. Required when authentication is turned on. See [Authentication](#authentication). |
| `serviceConfig.maxQueryDepth`                   | `15`    | GraphQL only: the deepest nesting of fields in a document. |
| `serviceConfig.maxQueryComplexity`              | `100`   | GraphQL only: the most complex document, where a field counts `1` and a to-many relation field `20`. |

A setting left out keeps its default. An unknown setting, or a page size out of range, stops the service at startup with a message that names it.

Set the table in the `Config.toml` file, or in a file named by the `BAL_CONFIG_FILES` environment variable. A `-C` argument or an environment variable cannot set one field of `dataserviceConfig`.

## Authentication

By default, a data service requires no credential, so any caller that reaches it can use every operation it exposes. To require credentials and check scopes, set `auth` to `true` in the `Ballerina.toml` file.

```toml
[tool.persist.options.dataservice]
protocol = "http"
auth = true
```

Then configure at least one authentication provider in the `Config.toml` file. The service does not start without one. A provider is configured as in `ballerina/http`: a file user store or LDAP user store for basic authentication, or a JWT validator or OAuth2 introspection for bearer tokens.

The following configuration uses the file user store with two users.

```toml
[[dataserviceConfig.serviceConfig.auth]]
fileUserStoreConfig = {}

[[ballerina.auth.users]]
username = "partner"
password = "partner-pass"
scopes = ["hr:read"]

[[ballerina.auth.users]]
username = "admin"
password = "admin-pass"
scopes = ["hr:admin", "departments:read", "assignments:read", "projects:read"]
```

A JWT validator is configured in the same list.

```toml
[[dataserviceConfig.serviceConfig.auth]]
[dataserviceConfig.serviceConfig.auth.jwtValidatorConfig]
issuer = "https://idp.example.com"
audience = "hr-api"
scopeKey = "scope"

[dataserviceConfig.serviceConfig.auth.jwtValidatorConfig.signatureConfig.jwksConfig]
url = "https://idp.example.com/oauth2/jwks"
```

A `Basic` credential is checked only by the user stores, and a `Bearer` credential only by the JWT and OAuth2 providers.

### Scopes

Each action of an entity requires a scope. By default, the scope is `<collection>:<action>`, such as `employees:read` or `employees:create`. Set other scopes with the `scopes` field of the `@dataservice:Expose` annotation, as described in the [Data model](/learn/persist-data-service-model/#set-the-scopes-of-each-action) section. A caller needs any one scope of the action.

The examples below use this data model: `Employee` gives its own scopes, and `Department` is read-only with the default scope `departments:read`.

```ballerina
# A department of the company.
@dataservice:Expose {operations: [dataservice:READ]}
type Department record {|
    // ...
|};

# A person employed by the company.
@dataservice:Expose {
    scopes: {
        read: ["hr:read", "hr:admin"],
        create: ["hr:admin"],
        update: ["hr:admin"],
        delete: ["hr:admin"]
    }
}
type Employee record {|
    // ...
|};
```

A request without a valid credential is answered with `401 Unauthorized` and the `UNAUTHENTICATED` code, and a caller without a scope of the action with `403 Forbidden` and the `FORBIDDEN` code.

```
$ curl -i localhost:9090/api/employees/1
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Basic realm="dataservice"
content-type: application/json

{"code":"UNAUTHENTICATED", "message":"The request needs a valid credential."}

$ curl -u partner:partner-pass localhost:9090/api/employees/1
{"id":1, "firstName":"Ann", "lastName":"Perera", "email":null, "hiredOn":"2024-03-01", "status":"ACTIVE", "departmentId":1}

$ curl -u partner:partner-pass -X PATCH localhost:9090/api/employees/1 -H 'Content-Type: application/json' -d '{"lastName": "Fernando"}'
{"code":"FORBIDDEN", "message":"The caller holds no scope that the operation needs."}
```

A relation also requires a `read` scope of the related entity, when the request names it in `fields` on HTTP, or selects it on GraphQL. The check runs before the record is read, so a caller without the scope does not learn whether the record exists.

```
$ curl -u partner:partner-pass 'localhost:9090/api/employees/1?fields=department'
{"code":"FORBIDDEN", "message":"The relation 'department' of the entity 'Employee' needs a 'read' scope of the entity 'Department'."}

$ curl -u admin:admin-pass 'localhost:9090/api/employees/1?fields=firstName,department.name'
{"id":1, "firstName":"Ann", "department":{"id":1, "name":"Engineering"}}
```

Create, update, and delete return the record only to a caller who may read it. A caller without a `read` scope still makes the change, and gets `201 Created` or `204 No Content` without a body on HTTP, or `null` on GraphQL.

### Authentication on GraphQL

A GraphQL data service checks the credential before it parses the document, so neither the schema nor a validation error is shown to a caller without a valid credential. Such a request is answered with `400 Bad Request` and the `UNAUTHENTICATED` code. A caller without a scope gets a `FORBIDDEN` error on the root field.

```json
{"errors":[{"message":"The request needs a valid credential.", "extensions":{"code":"UNAUTHENTICATED"}}]}
```

With authentication, the service accepts only `POST` requests, so a cross-site `GET` cannot run a document with a browser's saved credentials.

### Introspection with authentication

The OpenAPI definition and Swagger UI of an HTTP service, and the schema of a GraphQL service, require a valid credential. To hide them completely, set `introspection` to `false` in the `Ballerina.toml` file.

## Tuning

A data service runs one or a few SQL queries per request, so most of its performance comes from the database. The steps below are ordered by how much they help.

### Index the foreign keys on PostgreSQL and SQL Server

MySQL creates an index for each foreign key. PostgreSQL and SQL Server do not, so without an index, every read of a relation scans the related table. This is the largest single factor in the performance of relation reads on these databases.

The `script.sql` file that `bal persist` generates creates these indexes. <!-- TODO(release): name the tool.persist version that creates the foreign key indexes (ballerina-library#9945). --> For a database created by an earlier version, or one that you pull, create an index on each foreign key column yourself.

```sql
CREATE INDEX "idx_employee_departmentid" ON "Employee" ("departmentId");
CREATE INDEX "idx_assignment_projectcode" ON "Assignment" ("projectCode");
```

A foreign key column that is the first column of the primary key, such as `employeeId` in `Assignment`, is already indexed.

### Run on Java 25

On Java 21, the MySQL driver blocks the threads that Ballerina runs on while it waits for the database. Java 25 removes that limit, which speeds up writes several times. Ballerina Swan Lake Update 14 runs on Java 25. If you build with an earlier update, run the service on a Java 25 runtime. For code to cloud, set the base image in the `Cloud.toml` file.

```toml
[container.image]
base = "ballerina/jvm-runtime:4.0"
```

### Give the service enough CPU

The service is often the limit before the database is. Going from 1 CPU to 2 CPUs roughly doubles the throughput of reads by key.

### Keep relation reads within the connection pool

`ballerinax/persist.sql` <!-- TODO(release): persist.sql version with ballerina-library#9375 --> reads the related records of a page in one query per batch of records. With an earlier version, a request that includes a to-many relation holds one connection for the page and takes another for the related records. When more such requests run at once than the pool has connections, they wait for one another until the pool times out. Upgrade, or keep the number of concurrent to-many reads below the pool size, or raise the pool size.

```toml
[ballerina.sql]
maxOpenConnections = 50
```

### Ask only for the relations you need

Each relation adds at least one query, and a to-many relation one query per record. Reading a page of records with a to-many relation can be more than ten times slower than reading the page alone. Leave relations out of `fields` on HTTP, or out of the selection set on GraphQL, unless the client uses them.

### Keep pages small for interactive clients

A large page returns about as many records per second as a small one, but each request takes longer. Use small pages, such as `20`, where a user is waiting, and large pages for batch work. Set the default with `pageSize`.

### Refresh table statistics after bulk loads

Right after a bulk load, the database's statistics can be far off, and the query planner can choose a full scan where an index would do. Refresh them after loading data.

| Database   | Statement |
|------------|-----------|
| MySQL      | `ANALYZE TABLE <table>, ...;` |
| PostgreSQL | `ANALYZE;` |
| SQL Server | `EXEC sp_updatestats;` |
