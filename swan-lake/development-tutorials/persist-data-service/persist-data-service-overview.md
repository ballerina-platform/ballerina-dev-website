---
layout: ballerina-persist-documentation-left-nav-pages-swanlake
title: Data service overview
description: The section gives an overview of the persist data service, which exposes a bal persist data model as an HTTP or GraphQL service.
keywords: ballerina, programming language, persist, data service, rest api, graphql, crud, database api
permalink: /learn/persist-data-service/persist-data-service-overview/
active: persist_data_service_overview
intro: A data service exposes the entities of a `bal persist` data model as an HTTP or GraphQL service. The `bal persist` tool generates the service along with the client API, so you get a CRUD API over the tables of a SQL database, with filters, sorting, paging, relations, and auth scopes, without writing the service yourself.
---

> **Note:** The data service is available from `tool.persist` 1.11.0. Run `bal tool update persist` to get the latest version of the tool. <!-- TODO(release): name the Ballerina distribution that bundles tool.persist 1.11.0, and the dataservice 1.0.0 packages. -->

A data service builds on the [`bal persist`](/learn/bal-persist-overview/) feature, and has three parts:

* Data model: the `bal persist` data model, with the `@dataservice:Expose` annotation on each entity to expose.
* CLI tool: the `--dataservice` option of `bal persist add`, `pull`, and `generate`, which turns on the data service.
* Generated service: an HTTP or GraphQL service that `bal build` generates with the client API. The service calls the client API for each request.

The following diagram illustrates how a data service is generated and served.

![Data service diagram](/learn/images/persist-data-service-diagram.png "Data service diagram")

The generated service is an ordinary Ballerina service. It runs with `bal run`, is deployed like any other Ballerina program, and reports metrics and traces through Ballerina observability.

## Data model

The data service uses the data model in the `persist/model.bal` file. You choose the entities to expose with the `@dataservice:Expose` annotation of the `ballerina/dataservice` package. An entity without the annotation is not part of the service.

```ballerina
import ballerina/dataservice;
import ballerina/persist as _;

# A department of the company.
@dataservice:Expose
type Department record {|
    readonly int id;
    string name;
    Employee[] employees;
|};

# A person employed by the company.
@dataservice:Expose {operations: [dataservice:READ]}
type Employee record {|
    readonly int id;
    string name;
    Department department;
|};
```

By default, an exposed entity allows all four actions: read, create, update, and delete. In the example above, `Employee` is read-only. Field annotations control whether a field is returned and accepted, and scopes control who can call each action.

Learn more about the annotations in the [Data model](/learn/persist-data-service-model/) section.

## CLI tool

The data service is turned on by the `[tool.persist.options.dataservice]` table in the `Ballerina.toml` file. The `--dataservice` option of the `bal persist` commands writes it for you. The option takes the protocol of the service, `http` or `graphql`.

```
$ bal persist add --datastore mysql --dataservice http
```

The command adds the following entry to the `Ballerina.toml` file.

```toml
[[tool.persist]]
id = "generate-db-client"
targetModule = "hr_service"
options.datastore = "mysql"
filePath = "persist/model.bal"

[tool.persist.options.dataservice]
protocol = "http"
```

For an existing database, `bal persist pull --dataservice http` introspects the database, writes the data model with the `@dataservice:Expose` annotation on each table it can expose, and adds the same entry.

Learn more about the commands and the generated files in the [CLI tool](/learn/persist-data-service-cli-tool/) section.

## Generated service

`bal build` generates the client API and the data service into the `generated` directory. The data service is in three files:

* `dataservice.bal`: the listener and the service.
* `dataservice_types.bal`: the types that the service sends and receives.
* `dataservice_config.bal`: the runtime settings, such as the port, read from the `Config.toml` file.

Each exposed entity gets these operations, depending on the actions it allows:

| Action   | Operations                                      |
|----------|-------------------------------------------------|
| `read`   | Get a page of records, get one record by its key, and get the related records |
| `create` | Create one record, or many in one request       |
| `update` | Update the given fields of one record           |
| `delete` | Delete one record                               |

A page of records can be filtered, sorted, and paged. On HTTP, a request can also select the fields to return, including the fields of related records. On GraphQL, the query's selection set does the same.

Learn more about the generated services in the [HTTP service](/learn/persist-data-service-http/) and [GraphQL service](/learn/persist-data-service-graphql/) sections.

## Generate and run a data service

The following steps create an HTTP data service over a MySQL database for a small HR model.

1. Create a package and add `bal persist` with a data service.

    ```
    $ bal new hr_service
    $ cd hr_service
    $ bal persist add --datastore mysql --dataservice http
    ```

2. Define the data model in the `persist/model.bal` file and annotate the entities to expose.

    ```ballerina
    import ballerina/dataservice;
    import ballerina/persist as _;
    import ballerina/time;
    import ballerinax/persist.sql;

    # The employment status of an employee.
    public enum EmployeeStatus {
        ACTIVE,
        ON_LEAVE,
        LEFT
    }

    # A department of the company.
    @dataservice:Expose
    type Department record {|
        @sql:Generated
        readonly int id;
        string name;
        Employee[] employees;
    |};

    # A person employed by the company.
    @dataservice:Expose
    type Employee record {|
        @sql:Generated
        readonly int id;
        string firstName;
        string lastName;
        string? email;
        time:Date hiredOn;
        @sql:Decimal {precision: [10, 2]}
        decimal salary;
        EmployeeStatus status;
        int departmentId;
        @sql:Relation {keys: ["departmentId"]}
        Department department;
        Assignment[] assignments;
    |};

    # A project that employees work on.
    @dataservice:Expose
    type Project record {|
        readonly string code;
        string name;
        Assignment[] assignments;
    |};

    # The role of an employee in a project.
    @dataservice:Expose
    type Assignment record {|
        readonly int employeeId;
        readonly string projectCode;
        string role;
        @sql:Relation {keys: ["employeeId"]}
        Employee employee;
        @sql:Relation {keys: ["projectCode"]}
        Project project;
    |};
    ```

3. Build the package. The build generates the client API, the data service, a `Config.toml` file for the database connection, and the `generated/script.sql` file that creates the tables.

    ```
    $ bal build
    ```

4. Create the tables by running `generated/script.sql` against the database, and fill in the database connection in the `Config.toml` file.

    ```toml
    [hr_service]
    host = "localhost"
    port = 3306
    user = "root"
    password = "<password>"
    database = "hr"
    ```

5. Run the service. It listens on port `9090` under the base path `/api`.

    ```
    $ bal run
    ```

6. Call the service.

    ```
    $ curl -X POST localhost:9090/api/departments -H 'Content-Type: application/json' \
        -d '[{"name": "Engineering"}, {"name": "Sales"}]'
    {"items":[{"id":1, "name":"Engineering"}, {"id":2, "name":"Sales"}], "hasMore":false}

    $ curl localhost:9090/api/departments/1
    {"id":1, "name":"Engineering"}
    ```

> **Note:** A data service has no authentication unless you turn it on, so any caller that reaches it can use every operation it exposes. See [Authentication](/learn/persist-data-service-configuration/#authentication).

## Supported data stores

A data service is generated for the SQL data stores of `bal persist`: MySQL, MSSQL, PostgreSQL, and H2. It runs its queries in the database, so it is not available for the in-memory, Google Sheets, and Redis data stores.

A package has at most one data service. It is generated into the default module from the `persist/model.bal` data model.

## When to write the service yourself

Use a data service when the API is the tables as they are: create, read, update, and delete, with filters, sorting, paging, relations, and scopes. Write an HTTP or GraphQL service that calls the client API yourself when you need:

* Business logic, such as checking stock before an order is placed.
* A response shaped differently from the tables, such as totals or a joined view.
* An operation that spans entities, such as creating an order and its items in one transaction.

You can do both in one package. A service of the same protocol can attach to the generated `dataserviceListener` under another base path, so both are served on one port. The following service adds a headcount report next to the generated `/api` service.

```ballerina
import ballerina/persist;

final Client hrDb = check new ();

service /reports on dataserviceListener {

    resource function get headcount() returns record {|int departmentId; int employees;|}[]|error {
        stream<Employee, persist:Error?> rows = hrDb->/employees;
        return from Employee e in rows
            group by int departmentId = e.departmentId
            select {departmentId, employees: count(e)};
    }
}
```

```
$ curl localhost:9090/reports/headcount
[{"departmentId":1, "employees":2}, {"departmentId":2, "employees":1}]
```

A service that you write is not covered by the data service's authentication. Secure it with the auth configuration of `ballerina/http` or `ballerina/graphql`.
