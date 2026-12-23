---
title: Scan tool
description: Learn how to perform static code analysis on Ballerina projects to identify potential code smells, bugs, and vulnerabilities.
keywords: ballerina, scan, static code analysis, code smells, bugs, vulnerabilities
permalink: /learn/scan-tool/
active: scan-tool
---

The Ballerina scan tool is a static code analysis tool that performs analysis on Ballerina projects and identifies
potential code smells, bugs, and vulnerabilities without executing them.

> **Note:** The scan tool's rule set is deliberately focused. Ballerina already closes off several weakness classes that other static analysis tools must detect at scan time, because the compiler rejects them outright. The scan tool complements the compiler with rules for code smells, bugs, and vulnerabilities. See [Language guarantees](/learn/language-guarantees/) for what the compiler enforces.

This page shows how to install the tool, run a scan, and read its results.

## Install the tool

Execute the command below to pull the scan tool from [Ballerina Central](https://central.ballerina.io/ballerina/tool_scan/latest).

```
$ bal tool pull scan
```

`bal tool pull scan` installs the latest scan tool version compatible with your Ballerina distribution: 1.1.x for Ballerina 2201.13.2 (Swan Lake Update 13) and later, or 1.0.x for Ballerina 2201.12.x (Swan Lake Update 12). This page describes 1.1.x. Version 1.0.x has the same options and reports, but does not scan workspaces, does not have the rules `ballerina:13` and `ballerina:14`, and does not provide the scan for the editor. To update an earlier installation, run `bal tool update scan`.

To verify the installation and check the version:

```
$ bal tool list
```

For more information about managing Ballerina tools, refer to the [Ballerina CLI tool command documentation](https://ballerina.io/learn/cli-commands/#tool-commands).

## Run a scan

Run the following command inside a package directory:

```
$ bal scan
```

The output looks like this:

```
Running Scans

[
  {
    "location": {
      "filePath": "main.bal",
      "startLine": 23,
      ...
    },
    "rule": {
      "id": "ballerina:1",
      "name": "\"checkpanic\" should not be used",
      "severity": "LOW",
      ...
    },
    "message": "`checkpanic` panics if `parseCount(\"12\")` returns an error.",
    "hint": "Use `check` to return the error to the caller, or handle the error explicitly, instead of `checkpanic`.",
    ...
  }
]

1 issue(s)

View scan results at:
	file:///home/user/bal-scan-demo/target/report/scan_results.json
```

The scan compiles and analyzes every `.bal` file in the package, prints the issues it finds, and saves them to
`target/report/scan_results.json`. Only the issues are written to standard output, so `bal scan > issues.json` saves
valid JSON, unless a platform plugin starts a process that inherits standard output and prints to it. Everything else,
such as build tool output, progress messages, warnings, the issue summary, the report paths, and anything printed by
compiler plugins or platform plugins, is written to standard error. For every option the command accepts, see
[Command syntax and options](/learn/scan-tool-configuration/#command-syntax-and-options).

The scan exits with code `0` even when it finds issues. To make it fail on findings, for example, to stop a CI
pipeline on `HIGH` issues, see [Fail the scan on findings](/learn/scan-tool-configuration/#fail-the-scan-on-findings).

To accept an issue in the source instead of fixing it, add a `@scan:Suppress` annotation with the reason. Suppressed
issues are left out of the printed results and counted separately in the summary, such as
`3 issue(s), 2 suppressed`. See [Suppress issues](/learn/scan-tool-configuration/#suppress-issues).

### Details

- The saved report also contains the suppressed issues, each marked with a `suppressions` entry.
- `--list-rules` prints its rule table to standard output.
- The issues are listed in the same order in every run and every output: by file path, then by start line, start
  column, end line, and end column, then by rule ID. In a workspace, the files of every package are sorted together by
  their path from the workspace root.
- When the scan fails before reporting, for example, on a compilation error, a missing or out-of-date
  `Dependencies.toml`, a build tool that fails, an unmet suppression requirement, or a platform that is not declared or
  cannot be loaded, no issues are printed and a redirected file can be empty. The exit code alone does not show whether
  results were written: a tripped gate, or a platform that fails while it receives the results, also exits with code
  `1`, but only after the results are printed and saved. See
  [Exit codes](/learn/scan-tool-configuration/#exit-codes).

## Choose what to scan

By default, `bal scan` analyzes the package or workspace in the current directory. To analyze another package, pass
its path:

```
$ bal scan mypackage
```

The test sources of the package are scanned too. To leave them out, see
[Exclude test sources](/learn/scan-tool-configuration/#exclude-test-sources).

To analyze a standalone Ballerina file, pass the file name:

```
$ bal scan myfile.bal
```

A file that is part of a package cannot be analyzed on its own. Analyze the whole package instead.

To analyze a workspace, run `bal scan` in the workspace root or pass its path. The scan resolves the workspace
dependencies and analyzes each package in dependency order. The issues of every package are printed as one document,
and empty packages are skipped with a warning.

To analyze a single package of a workspace, run `bal scan` in the root of that package or pass its path. As with
`bal build`, only that package is scanned: the packages of the workspace that it imports are resolved from the
workspace, and the package is reported on its own, with its results in its own `target/report`.

> **Note:** A path that starts with a dash, such as `-mypkg`, is read as an option. Write it after `--`, as in
> `bal scan -- -mypkg`.

### Dependency resolution

The scan uses the dependency versions locked in `Dependencies.toml`, as `bal build --locking-mode=hard` does, and does
not update the file. A package without `Dependencies.toml` cannot be scanned, in the command line or the editor, and
its rules are not listed either: the scan fails with exit code `1`. Run `bal build` first to lock its dependencies.

A package whose `Dependencies.toml` is out of date is not scanned either. The file is out of date when `bal build`
would lock a dependency that the package uses differently, such as a dependency it does not lock, one locked at
another version, or one locked with another scope. The error names each such dependency. Run `bal build`, or
`bal pack` for a library, to update the file.

A package that imports a module of a package that cannot be resolved fails the scan with an error that lists each
such import.

> **Note:** In a workspace, each package needs its own `Dependencies.toml`, and one unlocked package fails the whole
> run.

The exception is the analyzers in the `[[analyzer]]` table of `Scan.toml`: they are not dependencies of the package, so
the scan resolves them itself. See [Settings only in Scan.toml](/learn/scan-tool-configuration/#settings-only-in-scantoml).

### Build tools

Before compiling a package, `bal scan` runs its build tools, the `[[tool]]` entries of `Ballerina.toml`, as
`bal build` does. The modules they generate, such as the client of `bal persist` or `bal openapi add`, then exist even
on a clean checkout. As with `bal build`, a build tool that is not in the local repository can be pulled from Ballerina
Central. A build tool that fails stops the scan with an error that names the package.

`Dependencies.toml` must also lock the dependencies that the generated code imports.

`--list-rules` and the scan in the editor do not run build tools, so they need the generated modules, for example, from
an earlier `bal build`.

## Generate reports

Every `bal scan` run saves its results to the `report` folder of the target directory, which is `target/report` for a
package or workspace, and `report` in the current directory for a standalone Ballerina file.

### Report formats

Use the `--report` option to choose which reports are saved:

| Value | File | Content |
|---|---|---|
| `json` | `scan_results.json` | The issues in JSON. This is the default. |
| `sarif` | `scan_results.sarif` | The issues in [SARIF](https://sarifweb.azurewebsites.net/), a standard format for static analysis results that tools such as GitHub code scanning read. |
| `html` | `index.html`, or named after the file for a standalone Ballerina file | The [HTML report](#html-report). |

The option can be given more than once or as a comma-separated list. For example, to save the SARIF results and the
HTML report in one run:

```
$ bal scan --report=sarif,html
```

`--report` changes only what is saved. The issues printed to standard output are always JSON. Each finding is reported
with its location, the details of the rule that raised it, a message, a hint on how to fix it, and other useful
information:

```json
[
  {
    "location": {
      "filePath": "main.bal",
      "startLine": 23,
      "endLine": 23,
      "startColumn": 17,
      "endColumn": 44,
      "startOffset": 875,
      "length": 27,
      "snippet": "checkpanic parseCount(\"12\")"
    },
    "rule": {
      "id": "ballerina:1",
      "numericId": 1,
      "name": "\"checkpanic\" should not be used",
      "description": "An expression is checked with `checkpanic`, which panics instead of returning the error.",
      "details": "If the checked expression evaluates to an error, `checkpanic` raises a panic instead of returning the error. Unless a caller traps the panic with `trap`, it unwinds the call stack and can terminate the program.",
      "helpUri": "https://ballerina.io/learn/scan-rules/#ballerina-1",
      "severity": "LOW",
      "tags": [
        "error-handling"
      ],
      "standards": {
        "cwe": [
          248,
          636
        ],
        "owasp": [
          {
            "year": 2025,
            "categories": [
              10
            ]
          }
        ]
      },
      "remediationEffort": "EASY",
      "ruleKind": "CODE_SMELL"
    },
    "source": "BUILT_IN",
    "fileName": "bal_scan_demo/main.bal",
    "filePath": "/home/user/bal-scan-demo/main.bal",
    "message": "`checkpanic` panics if `parseCount(\"12\")` returns an error.",
    "hint": "Use `check` to return the error to the caller, or handle the error explicitly, instead of `checkpanic`.",
    "partialFingerprints": {
      "ballerinaScanHash/v1": "39eabff86dc578a102130939e7ede1de:1"
    }
  }
]
```

The `location` gives one-based lines and columns, as the compiler diagnostics and the SARIF report do. Its `filePath`
is the path of the file relative to the package root, such as `modules/db/db.bal`, or to the workspace root in the
output and combined report of a workspace scan. The `scan_results.json` of each workspace package gives paths relative
to the root of that package, and a single Ballerina file gives its file name. The top-level `filePath` is the path of
the file as the scan loaded it.

The `message` says what is wrong at that place, such as ``Parameter `retries` is never used.``, and the `hint` says
how to fix it, such as ``Remove the unused parameter `retries`, or use it.`` Code longer than 60 characters, written
over more than one line, or holding a backtick is not quoted, so such an issue gets the general message of its rule,
such as `This function parameter is never used.` An issue without a hint has no `hint` field. In the SARIF report, the
message is the `message.text` of each result and the hint is its `properties.hint`.

The `partialFingerprints` identify an issue across runs, so that platforms can track it as the code changes. The hash
is computed from the rule ID, the package, the file path, and the tokens of the first flagged line, so it does not
change when lines are added above the issue, the line is re-indented, or a comment is added to it. Identical issues in
one file are numbered in source order after the hash, such as `:1` and `:2`.

> **Note:** `--format` and `--scan-report` are deprecated and print a warning that names their replacement:
> `--format=sarif` is `--report=sarif`, `--format=json` is `--report=json`, and `--scan-report` adds `html`.
> `--format` cannot be combined with `--report`. Until it is removed, `--format=sarif` also prints SARIF instead of
> JSON to standard output.

### HTML report

To also generate a detailed HTML report, add `html` to the `--report` option:

```
$ bal scan --report=json,html
```

The HTML report includes a summary of the total number of files scanned and the number of code smells, bugs, and
vulnerabilities found in each file. You can filter, search, and export the list of files.

![scan-report-summary-view](/learn/images/scan-tool-html-report-summary-view.png)

To investigate further, click on a file name to open the file view. This view shows the source of the file and
highlights the exact lines where problems were detected. Hover over a highlight to see a summary of the issue, or click
it to see the full details.

![scan-report-file-view](/learn/images/scan-tool-html-report-file-view.png)

The issues found in the file are listed in a table with the line, rule ID, name, kind, severity, CWE, and OWASP Top 10
category of each issue. Expand an issue to see its message, how to fix it, and the full rule details, such as its
location, source, tags, and fingerprint. From there, you can jump to the issue in the source using **Show in code**, or
open the rule's documentation using **Rule documentation**.

![scan-report-issue-view](/learn/images/scan-tool-html-report-issue-view.png)

### Custom target directory

To store the reports in another location, for example, when you work with multiple projects, use the `--target-dir`
option. The reports are written to the `report` folder inside this directory:

```
$ bal scan --target-dir="path/to/your/target/directory"
```

A relative `--target-dir` is resolved against the current directory, like other command-line paths. For example,
`bal scan ../orders --target-dir=out` saves the reports to `out/report` in the current directory.

In a workspace, `--target-dir` names one directory for the whole workspace, as it does for `bal build`. The combined
results and the HTML report are saved in `<dir>/report`, and the results of each package in
`<dir>/<package path>/report`, where the package path is its path from the workspace root. A package outside the
workspace root saves to `<dir>/_external/<org>/<name>/report`. For example, `bal scan --target-dir=/tmp/scan` in a
workspace with the packages `orders` and `apps/billing` saves:

```
/tmp/scan/report/scan_results.json                 combined results
/tmp/scan/report/index.html                        HTML report, with --report=json,html
/tmp/scan/orders/report/scan_results.json
/tmp/scan/apps/billing/report/scan_results.json
```

Without `--target-dir`, each package of a workspace saves its results in its own `target/report`, and the combined
results and the HTML report are saved in the `target/report` of the workspace.

### Details

- The reports are generated even when the results are also reported to a platform such as SonarQube. See
  [Integrate the scan tool](/learn/scan-tool-integration/).
- A standalone Ballerina file saves its reports in the `report` folder of the current directory, or of
  `--target-dir`. Its HTML report is named after the file.

## List rules

To view the rules available to your project, use the `--list-rules` option:

```
$ bal scan --list-rules
```

The output looks like this:

```
Resolving scan rules from package dependencies
	RuleID       | Rule Kind     | Severity | Rule Name
	-----------------------------------------------------------------------------------------
	ballerina:1  | CODE_SMELL    | LOW      | "checkpanic" should not be used
	ballerina:2  | CODE_SMELL    | LOW      | Unused function parameters should be removed
	...
	ballerina:13 | VULNERABILITY | HIGH     | Secrets should not be hard-coded
	ballerina:14 | VULNERABILITY | MEDIUM   | Secrets should be read from configurable variables
	...
```

The list contains the core rules, the rules contributed by the project's direct dependencies (library tools and static
code analyzer plugins, but not transitive dependencies), and the rules of the analyzers in the `[[analyzer]]` table of
`Scan.toml`, so it differs from project to project. For a single Ballerina file, such as
`bal scan main.bal --list-rules`, the core rules are listed, along with the rules of any imported module that provides
a scan-enabled compiler plugin. A rule that declares no severity is listed with the severity its kind is counted as,
followed by `(kind)`, such as `HIGH (kind)` for a `BUG` rule.

For detailed explanations of each rule, with noncompliant and compliant code examples, see [Scan rules](/learn/scan-rules/).
To run only some of these rules, or to skip the ones that don't apply to your project, use `--include-rules` or
`--exclude-rules`. See [Include and exclude rules](/learn/scan-tool-configuration/#include-and-exclude-rules). To
apply the same selection, and other settings such as the gate, to every run, save them in `Scan.toml`. See
[Share settings in Scan.toml](/learn/scan-tool-configuration/#share-settings-in-scantoml).

## Rule severity

Every rule has a `severity` that indicates how urgently a reported issue should be addressed, and how it can affect
development and deployment if left unresolved:

| Severity | Meaning | Impact |
|---|---|---|
| `BLOCKER` | A critical issue that is very likely to cause application failure or a security breach. | Should block merging or deployment until fixed. |
| `HIGH` | A serious issue likely to cause incorrect behavior or expose the application to exploitation. | Should be fixed before deployment. |
| `MEDIUM` | An issue that affects reliability, maintainability, or security to a moderate degree. | Should be scheduled and fixed soon, does not need to block deployment on its own. |
| `LOW` | A minor issue such as a code smell that affects readability or maintainability. | Safe to defer, but worth cleaning up over time. |
| `INFO` | An informational finding with no material severity. | Does not require action; useful for awareness. |

A rule that declares no severity, such as some plugin rules, is counted by its kind: `BUG` as `HIGH`, `VULNERABILITY`
as `MEDIUM`, and `CODE_SMELL` as `LOW`. The HTML report, the SARIF report, and the gate use this severity, while the
JSON results give only a severity that the rule declares.

Where applicable, a rule is also mapped to its relevant CWE and OWASP Top 10 coverage. See
[Security standards mapping](/learn/scan-rules/#security-standards-mapping).

To fail the scan when issues at or above a severity are found, see
[Fail the scan on findings](/learn/scan-tool-configuration/#fail-the-scan-on-findings).
