---
title: Scan rules
description: Learn about the scan rules used in Ballerina static code analysis.
keywords: ballerina runtime, static code analysis, scan rules, code smells, bugs, vulnerabilities
permalink: /learn/scan-rules/
active: scan-rules
rule_anchors: true
---

The Ballerina scan tool uses a set of predefined rules to analyze Ballerina code and identify potential issues such as
code smells, bugs, and vulnerabilities.
These rules are designed to help developers maintain high-quality code and
adhere to best practices.

## Security standards mapping

Several weakness classes are prevented by the language itself rather than by a rule, so they do not appear in the table below. See [Language guarantees](/learn/language-guarantees/) for what the compiler enforces.

The table below maps each rule to its [CWE](https://cwe.mitre.org/) identifiers, and to the [OWASP Top 10:2025](https://owasp.org/Top10/) category that lists those identifiers. A dash (—) marks a rule that has no mapping to that standard.

| Rule ID            | Rule                                                                                                 | CWE                                                                                                                      | OWASP Top 10:2025                                                                                                                                                                |
|--------------------|------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| ballerina:1        | ["checkpanic" should not be used](#ballerina-1)                                                      | [CWE-248](https://cwe.mitre.org/data/definitions/248.html), [CWE-636](https://cwe.mitre.org/data/definitions/636.html)   | [A10 Mishandling of Exceptional Conditions](https://owasp.org/Top10/2025/A10_2025-Mishandling_of_Exceptional_Conditions/)                                                        |
| ballerina:2        | [Unused function parameters should be removed](#ballerina-2)                                         | [CWE-561](https://cwe.mitre.org/data/definitions/561.html)                                                               | —                                                                                                                                                                                |
| ballerina:3        | [Public functions should be "isolated"](#ballerina-3)                                                | —                                                                                                                        | —                                                                                                                                                                                |
| ballerina:4        | [Public methods should be "isolated"](#ballerina-4)                                                  | —                                                                                                                        | —                                                                                                                                                                                |
| ballerina:5        | [Public classes should be "isolated"](#ballerina-5)                                                  | —                                                                                                                        | —                                                                                                                                                                                |
| ballerina:6        | [Public objects should be "isolated"](#ballerina-6)                                                  | —                                                                                                                        | —                                                                                                                                                                                |
| ballerina:7        | [Conditions should not always evaluate to "true"](#ballerina-7)                                      | [CWE-571](https://cwe.mitre.org/data/definitions/571.html)                                                               | —                                                                                                                                                                                |
| ballerina:8        | [Conditions should not always evaluate to "false"](#ballerina-8)                                     | [CWE-570](https://cwe.mitre.org/data/definitions/570.html)                                                               | —                                                                                                                                                                                |
| ballerina:9        | [Operations should not always evaluate to the same value](#ballerina-9)                              | [CWE-1164](https://cwe.mitre.org/data/definitions/1164.html)                                                             | —                                                                                                                                                                                |
| ballerina:10       | [Variables should not be assigned to themselves](#ballerina-10)                                      | [CWE-1164](https://cwe.mitre.org/data/definitions/1164.html)                                                             | —                                                                                                                                                                                |
| ballerina:11       | [Unused private class fields should be removed](#ballerina-11)                                       | [CWE-561](https://cwe.mitre.org/data/definitions/561.html)                                                               | —                                                                                                                                                                                |
| ballerina:12       | [Range expressions should not be empty](#ballerina-12)                                               | [CWE-561](https://cwe.mitre.org/data/definitions/561.html)                                                               | —                                                                                                                                                                                |
| ballerina:13       | [Secrets should not be hard-coded](#ballerina-13)                                                    | [CWE-798](https://cwe.mitre.org/data/definitions/798.html), [CWE-259](https://cwe.mitre.org/data/definitions/259.html)   | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                                                                                    |
| ballerina:14       | [Secrets should be read from configurable variables](#ballerina-14)                                  | [CWE-798](https://cwe.mitre.org/data/definitions/798.html)                                                               | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                                                                                    |
| ballerina/crypto:1 | [Insecure cipher modes and padding schemes should not be used](#ballerina-crypto-1)                  | [CWE-327](https://cwe.mitre.org/data/definitions/327.html), [CWE-780](https://cwe.mitre.org/data/definitions/780.html)   | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/crypto:2 | [Password hashes should not be computed with a low work factor](#ballerina-crypto-2)                 | [CWE-916](https://cwe.mitre.org/data/definitions/916.html), [CWE-327](https://cwe.mitre.org/data/definitions/327.html)   | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/crypto:3 | [Initialization vectors should not be hard-coded](#ballerina-crypto-3)                               | [CWE-323](https://cwe.mitre.org/data/definitions/323.html)                                                               | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/crypto:4 | [Weak hashing and signature algorithms should not be used](#ballerina-crypto-4)                      | [CWE-327](https://cwe.mitre.org/data/definitions/327.html), [CWE-328](https://cwe.mitre.org/data/definitions/328.html)   | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/crypto:5 | [Key material should not be hard-coded](#ballerina-crypto-5)                                         | [CWE-321](https://cwe.mitre.org/data/definitions/321.html), [CWE-798](https://cwe.mitre.org/data/definitions/798.html)   | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/crypto:6 | [Weak symmetric algorithms should not be used for PGP encryption](#ballerina-crypto-6)               | [CWE-327](https://cwe.mitre.org/data/definitions/327.html)                                                               | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/crypto:7 | [Integrity protection should not be disabled for PGP encryption](#ballerina-crypto-7)                | [CWE-353](https://cwe.mitre.org/data/definitions/353.html), [CWE-354](https://cwe.mitre.org/data/definitions/354.html)   | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/crypto:8 | [Short authentication tags should not be used for AES-GCM encryption](#ballerina-crypto-8)           | [CWE-327](https://cwe.mitre.org/data/definitions/327.html)                                                               | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/crypto:9 | [Verification results should not be discarded](#ballerina-crypto-9)                                  | [CWE-347](https://cwe.mitre.org/data/definitions/347.html), [CWE-252](https://cwe.mitre.org/data/definitions/252.html)   | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/file:1   | [Publicly writable directories should not be used for file operations](#ballerina-file-1)            | [CWE-377](https://cwe.mitre.org/data/definitions/377.html), [CWE-379](https://cwe.mitre.org/data/definitions/379.html)   | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                                                                                        |
| ballerina/file:2   | [File function calls should not be vulnerable to path injection attacks](#ballerina-file-2)          | [CWE-22](https://cwe.mitre.org/data/definitions/22.html)                                                                 | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                                                                                        |
| ballerina/http:1   | [Resources should not use the "default" accessor](#ballerina-http-1)                                 | [CWE-352](https://cwe.mitre.org/data/definitions/352.html), [CWE-749](https://cwe.mitre.org/data/definitions/749.html)   | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                                                                                        |
| ballerina/http:2   | [Cross-Origin Resource Sharing should not allow every origin](#ballerina-http-2)                     | [CWE-942](https://cwe.mitre.org/data/definitions/942.html)                                                               | [A02 Security Misconfiguration](https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/)                                                                                |
| ballerina/http:3   | [Server-side requests should not be vulnerable to traversing attacks](#ballerina-http-3)             | [CWE-918](https://cwe.mitre.org/data/definitions/918.html)                                                               | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                                                                                        |
| ballerina/http:4   | [HTTP request redirections should not be open to forging attacks](#ballerina-http-4)                 | [CWE-601](https://cwe.mitre.org/data/definitions/601.html)                                                               | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                                                                                        |
| ballerina/http:5   | [Credentials should not be allowed with a wildcard CORS origin](#ballerina-http-5)                   | [CWE-942](https://cwe.mitre.org/data/definitions/942.html), [CWE-346](https://cwe.mitre.org/data/definitions/346.html)   | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                                                                                        |
| ballerina/http:6   | [TLS certificate and host name validation should not be disabled](#ballerina-http-6)                 | [CWE-295](https://cwe.mitre.org/data/definitions/295.html), [CWE-297](https://cwe.mitre.org/data/definitions/297.html)   | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                                                                                    |
| ballerina/http:7   | [Weak TLS protocol versions should not be enabled](#ballerina-http-7)                                | [CWE-326](https://cwe.mitre.org/data/definitions/326.html), [CWE-327](https://cwe.mitre.org/data/definitions/327.html)   | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/http:8   | [Authorization headers should not be forwarded across redirects](#ballerina-http-8)                  | [CWE-200](https://cwe.mitre.org/data/definitions/200.html), [CWE-522](https://cwe.mitre.org/data/definitions/522.html)   | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/http:9   | [Cookies should be created with the "secure" and "httpOnly" flags](#ballerina-http-9)                | [CWE-614](https://cwe.mitre.org/data/definitions/614.html), [CWE-1004](https://cwe.mitre.org/data/definitions/1004.html) | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                                                                                    |
| ballerina/http:10  | [TLS validation should not be disabled on authentication provider clients](#ballerina-http-10)       | [CWE-295](https://cwe.mitre.org/data/definitions/295.html)                                                               | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                                                                                    |
| ballerina/http:11  | [JSON Web Token validators should verify the signature, issuer and audience](#ballerina-http-11)     | [CWE-347](https://cwe.mitre.org/data/definitions/347.html)                                                               | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                                                                                    |
| ballerina/http:12  | [Authenticated requests should be authorized with scopes](#ballerina-http-12)                        | [CWE-862](https://cwe.mitre.org/data/definitions/862.html)                                                               | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                                                                                        |
| ballerina/http:13  | [Credentials should not be accepted over a listener without TLS](#ballerina-http-13)                 | [CWE-319](https://cwe.mitre.org/data/definitions/319.html)                                                               | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/http:14  | [Caller redirections should not be open to forging attacks](#ballerina-http-14)                      | [CWE-601](https://cwe.mitre.org/data/definitions/601.html)                                                               | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                                                                                        |
| ballerina/http:15  | [Request bodies should not be accepted without a size limit](#ballerina-http-15)                     | [CWE-770](https://cwe.mitre.org/data/definitions/770.html)                                                               | [A06 Insecure Design](https://owasp.org/Top10/2025/A06_2025-Insecure_Design/)                                                                                                    |
| ballerina/http:16  | [Responses that require authentication should not be stored by shared caches](#ballerina-http-16)    | [CWE-524](https://cwe.mitre.org/data/definitions/524.html), [CWE-525](https://cwe.mitre.org/data/definitions/525.html)   | [A02 Security Misconfiguration](https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/)                                                                                |
| ballerina/http:17  | [The "server" response header should not disclose a product version](#ballerina-http-17)             | [CWE-200](https://cwe.mitre.org/data/definitions/200.html)                                                               | [A02 Security Misconfiguration](https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/)                                                                                |
| ballerina/http:18  | [Authenticated responses should not be served from a cache without revalidation](#ballerina-http-18) | [CWE-524](https://cwe.mitre.org/data/definitions/524.html)                                                               | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                                                                                        |
| ballerina/io:1     | [I/O function calls should not be vulnerable to path injection attacks](#ballerina-io-1)             | [CWE-22](https://cwe.mitre.org/data/definitions/22.html)                                                                 | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                                                                                        |
| ballerina/io:2     | [Configurable variables should not be printed to the console](#ballerina-io-2)                       | [CWE-532](https://cwe.mitre.org/data/definitions/532.html), [CWE-200](https://cwe.mitre.org/data/definitions/200.html)   | [A09 Security Logging and Alerting Failures](https://owasp.org/Top10/2025/A09_2025-Security_Logging_and_Alerting_Failures/)                                                      |
| ballerina/log:1    | [Configurable variables that may hold secrets should not be logged](#ballerina-log-1)                | [CWE-532](https://cwe.mitre.org/data/definitions/532.html)                                                               | [A09 Security Logging and Alerting Failures](https://owasp.org/Top10/2025/A09_2025-Security_Logging_and_Alerting_Failures/)                                                      |
| ballerina/log:2    | [Log files should not be written to world-writable directories](#ballerina-log-2)                    | [CWE-379](https://cwe.mitre.org/data/definitions/379.html)                                                               | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                                                                                        |
| ballerina/os:1     | [System command arguments should not be built from unvalidated user input](#ballerina-os-1)          | [CWE-78](https://cwe.mitre.org/data/definitions/78.html), [CWE-88](https://cwe.mitre.org/data/definitions/88.html)       | [A05 Injection](https://owasp.org/Top10/2025/A05_2025-Injection/)                                                                                                                |
| ballerina/os:2     | [Environment variables should not be set from unvalidated user input](#ballerina-os-2)               | [CWE-454](https://cwe.mitre.org/data/definitions/454.html), [CWE-15](https://cwe.mitre.org/data/definitions/15.html)     | [A02 Security Misconfiguration](https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/), [A06 Insecure Design](https://owasp.org/Top10/2025/A06_2025-Insecure_Design/) |
| ballerina/os:3     | [Commands should not be run through a shell interpreter](#ballerina-os-3)                            | [CWE-78](https://cwe.mitre.org/data/definitions/78.html)                                                                 | [A05 Injection](https://owasp.org/Top10/2025/A05_2025-Injection/)                                                                                                                |
| ballerina/os:4     | [Executables should not be resolved through the "PATH" environment variable](#ballerina-os-4)        | [CWE-426](https://cwe.mitre.org/data/definitions/426.html)                                                               | [A05 Injection](https://owasp.org/Top10/2025/A05_2025-Injection/)                                                                                                                |
| ballerina/jwt:1    | [JSON Web Tokens should not be signed or verified with weak algorithms](#ballerina-jwt-1)            | [CWE-327](https://cwe.mitre.org/data/definitions/327.html), [CWE-347](https://cwe.mitre.org/data/definitions/347.html)   | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/jwt:2    | [JSON Web Tokens should not be validated without a signature configuration](#ballerina-jwt-2)        | [CWE-347](https://cwe.mitre.org/data/definitions/347.html)                                                               | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                                                                                    |
| ballerina/jwt:3    | [JSON Web Tokens should be validated against the expected issuer and audience](#ballerina-jwt-3)     | [CWE-287](https://cwe.mitre.org/data/definitions/287.html)                                                               | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                                                                                    |
| ballerina/jwt:4    | [JSON Web Tokens should not be issued with a long expiry time](#ballerina-jwt-4)                     | [CWE-613](https://cwe.mitre.org/data/definitions/613.html)                                                               | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                                                                                    |
| ballerina/jwt:5    | [JSON Web Tokens should not be validated with a large clock skew](#ballerina-jwt-5)                  | [CWE-613](https://cwe.mitre.org/data/definitions/613.html)                                                               | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                                                                                    |
| ballerina/jwt:6    | [TLS validation should not be disabled on the JWKS endpoint client](#ballerina-jwt-6)                | [CWE-295](https://cwe.mitre.org/data/definitions/295.html), [CWE-296](https://cwe.mitre.org/data/definitions/296.html)   | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/jwt:7    | [JSON Web Tokens should not be decoded without being verified](#ballerina-jwt-7)                     | [CWE-347](https://cwe.mitre.org/data/definitions/347.html), [CWE-345](https://cwe.mitre.org/data/definitions/345.html)   | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                                                                                    |
| ballerina/email:1  | [Mail server host names should be verified on TLS connections](#ballerina-email-1)                   | [CWE-297](https://cwe.mitre.org/data/definitions/297.html), [CWE-295](https://cwe.mitre.org/data/definitions/295.html)   | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                                                                                    |
| ballerina/email:2  | [Mail server connections should not be made without TLS](#ballerina-email-2)                         | [CWE-319](https://cwe.mitre.org/data/definitions/319.html)                                                               | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/email:3  | [Email clients should not fall back to plaintext when TLS is unavailable](#ballerina-email-3)        | [CWE-757](https://cwe.mitre.org/data/definitions/757.html), [CWE-319](https://cwe.mitre.org/data/definitions/319.html)   | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerina/email:4  | [Weak TLS protocol versions should not be allowed](#ballerina-email-4)                               | [CWE-327](https://cwe.mitre.org/data/definitions/327.html), [CWE-326](https://cwe.mitre.org/data/definitions/326.html)   | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                                                                                      |
| ballerinax/mysql:1 | [A secure password should be used when connecting to a database](#ballerinax-mysql-1)                | [CWE-258](https://cwe.mitre.org/data/definitions/258.html), [CWE-521](https://cwe.mitre.org/data/definitions/521.html)   | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                                                                                    |

## Language rules

### "checkpanic" should not be used

| Property              | Description                                                                                                               |
|-----------------------|---------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina:1                                                                                                               |
| **Rule Kind**         | Code Smell                                                                                                                |
| **Severity**          | Low                                                                                                                       |
| **CWE**               | [CWE-248](https://cwe.mitre.org/data/definitions/248.html), [CWE-636](https://cwe.mitre.org/data/definitions/636.html)    |
| **OWASP Top 10:2025** | [A10 Mishandling of Exceptional Conditions](https://owasp.org/Top10/2025/A10_2025-Mishandling_of_Exceptional_Conditions/) |

An expression is checked with `checkpanic`, which panics instead of returning the error.

If the checked expression evaluates to an error, `checkpanic` raises a panic instead of returning the error. Unless a caller traps the panic with `trap`, it unwinds the call stack and can terminate the program.

**How to fix:** Use `check` to return the error to the caller, or handle the error explicitly, instead of `checkpanic`.

#### Noncompliant Code Example

```ballerina
public function checkResult() {
    json result = checkpanic getResult(); // Noncompliant
    
    // ...
}

public function getResult() returns json|error {
    // ...
}
```

#### Compliant Code Example

Check and handle the error explicitly.

```ballerina
public function checkResult() {
    json|error result = getResult();

    if result is error {
        // handle error
    }

    // ...
}

public function getResult() returns json|error {
    // ...
}
```

Use `check`, which returns the error or transfers control to an `on fail` block, instead of panicking.

```ballerina
public function checkResult() returns error? {
    json result = check getResult();
}

public function getResult() returns json|error {
    // ...
}
```

### Unused function parameters should be removed

| Property      | Description                                                |
|---------------|------------------------------------------------------------|
| **Rule ID**   | ballerina:2                                                |
| **Rule Kind** | Code Smell                                                 |
| **Severity**  | Low                                                        |
| **CWE**       | [CWE-561](https://cwe.mitre.org/data/definitions/561.html) |

A function parameter is declared but never used within the function body.

A parameter that the function body never references adds noise and misleads readers about what the function depends on. It often indicates an incomplete implementation or a leftover from refactoring.

The rule does not report the following:

- A parameter is not reported when the signature is fixed elsewhere: by an external function, by an object type included with `*T`, or by the type of a service declaration or object constructor.
- A parameter of an anonymous function is not reported when a function type is expected there, such as the type of a parameter, variable, field, default value, type cast, list or mapping.

**How to fix:** Remove the parameter, or use it in the function body.

#### Noncompliant Code Example

```ballerina
import ballerina/io;

function name(int a, int b) { // Noncompliant: "b" is never used
   io:println(a);
}

public function main() {
   name(1, 2);
}
```

#### Compliant Code Example

Remove unused function parameters to improve code clarity and maintainability. If the parameter is intended for future use or completeness, consider documenting it or refactoring the function to use it.

```ballerina
import ballerina/io;

function name(int a) {
   io:println(a);
}

public function main() {
   name(1);
}
```

### Public functions should be "isolated"

| Property      | Description |
|---------------|-------------|
| **Rule ID**   | ballerina:3 |
| **Rule Kind** | Code Smell  |
| **Severity**  | Low         |

A public function is not marked `isolated`.

A public function that is not `isolated` cannot be called from isolated code or from concurrently running workers, because the compiler cannot prove that it is free of data races. This limits how callers can reuse it in concurrent code.

The rule does not report the following:

- A `main` function is not reported, as it is the program's entry point, not an API that other code calls.
- Constructs in test sources are not reported, as they are not part of the public API of the package.

**How to fix:** Mark the function `isolated`, and access mutable module-level state only in `lock` statements.

#### Noncompliant Code Example

```ballerina
public function helperFunction() { // Noncompliant
   // isolated code
}
```

#### Compliant Code Example

Mark public functions as isolated to ensure the function can be called concurrently.

```ballerina
public isolated function helperFunction() {
   // isolated code
}
```

### Public methods should be "isolated"

| Property      | Description |
|---------------|-------------|
| **Rule ID**   | ballerina:4 |
| **Rule Kind** | Code Smell  |
| **Severity**  | Low         |

A public method is not marked `isolated`.

A public method that is not `isolated` cannot be called from isolated code or from concurrently running workers, because the compiler cannot prove that it is free of data races. This limits how callers can reuse it in concurrent code.

The rule does not report the following:

- Constructs in test sources are not reported, as they are not part of the public API of the package.

**How to fix:** Mark the method `isolated`, and access mutable state only in `lock` statements.

#### Noncompliant Code Example

```ballerina
class EvenNumber {
    int i = 1;

    public function generate() returns int { // Noncompliant
        return self.i * 2;
    }
}
```

#### Compliant Code Example

Mark public methods as isolated to ensure the method can be called concurrently.

```ballerina
class EvenNumber {
    int i = 1;

    public isolated function generate() returns int {
        lock {
            return self.i * 2;
        }
    }
}
```

### Public classes should be "isolated"

| Property      | Description |
|---------------|-------------|
| **Rule ID**   | ballerina:5 |
| **Rule Kind** | Code Smell  |
| **Severity**  | Low         |

A public class is not marked `isolated`.

Instances of a public class that is not `isolated` cannot be shared safely with isolated code or concurrently running workers. A listener also calls the methods of a `service class` concurrently only when the class is `isolated`.

The rule does not report the following:

- A `readonly` class is not reported, as its instances are immutable and can be shared without a lock.
- Constructs in test sources are not reported, as they are not part of the public API of the package.

**How to fix:** Mark the class `isolated` and access its mutable fields only in `lock` statements, or make it a `readonly` class.

#### Noncompliant Code Example

```ballerina
public class EvenNumber { // Noncompliant
    int i = 1;

    public isolated function generate() returns int {
        lock {
            return self.i * 2;
        }
    }
}
```

#### Compliant Code Example

Mark public classes as isolated to ensure the class can be used in a concurrent environment.

```ballerina
public isolated class EvenNumber {
    int i = 1;

    public isolated function generate() returns int {
        lock {
            return self.i * 2;
        }
    }
}
```

### Public objects should be "isolated"

| Property      | Description |
|---------------|-------------|
| **Rule ID**   | ballerina:6 |
| **Rule Kind** | Code Smell  |
| **Severity**  | Low         |

A public object type is not marked `isolated`.

Values of a public object type that is not `isolated` cannot be shared safely with isolated code or concurrently running workers.

The rule does not report the following:

- A public `service object` type is not reported: it is the contract a listener accepts, and marking it `isolated` would require every service that implements it to be isolated.
- Constructs in test sources are not reported, as they are not part of the public API of the package.

**How to fix:** Mark the object `isolated` and access its mutable fields only in `lock` statements.

#### Noncompliant Code Example

```ballerina
public type Hashable object { // Noncompliant
    function hash() returns int;
};
```

#### Compliant Code Example

Mark public objects as isolated to ensure the object can be used in a concurrent environment.

```ballerina
public type Hashable isolated object {
    function hash() returns int;
};
```

### Conditions should not always evaluate to "true"

| Property      | Description                                                |
|---------------|------------------------------------------------------------|
| **Rule ID**   | ballerina:7                                                |
| **Rule Kind** | Code Smell                                                 |
| **Severity**  | Low                                                        |
| **CWE**       | [CWE-571](https://cwe.mitre.org/data/definitions/571.html) |

An operation evaluates to `true` regardless of the runtime values of its operands.

Based on the operator and a constant operand, such as a comparison against `int:MAX_VALUE` or `float:Infinity`, or short-circuiting with a literal `true` or `false`, the result never changes. This is usually unintended and points to dead logic or a mistake in the condition.

**How to fix:** Correct the operation so that its result depends on its operands, or replace it with its result, keeping any call in its operands that must still run.

#### Noncompliant Code Example

```ballerina
public function main() {
   int a = 1;
   boolean b = a <= int:MAX_VALUE; // Noncompliant
}
```

#### Compliant Code Example

Compare against a value that can change the result, or remove the condition.

```ballerina
public function main() {
   int a = 1;
   boolean b = a <= 10;
}
```

### Conditions should not always evaluate to "false"

| Property      | Description                                                |
|---------------|------------------------------------------------------------|
| **Rule ID**   | ballerina:8                                                |
| **Rule Kind** | Code Smell                                                 |
| **Severity**  | Low                                                        |
| **CWE**       | [CWE-570](https://cwe.mitre.org/data/definitions/570.html) |

An operation evaluates to `false` regardless of the runtime values of its operands.

Based on the operator and a constant operand, such as a comparison against `int:MAX_VALUE`, `int:MIN_VALUE` or `float:Infinity`, the result never changes. This is usually unintended and points to dead logic or a mistake in the condition.

**How to fix:** Correct the operation so that its result depends on its operands, or replace it with its result, keeping any call in its operands that must still run.

#### Noncompliant Code Example

```ballerina
public function main() {
   int a = 1;
   boolean b = a < int:MIN_VALUE; // Noncompliant
}
```

#### Compliant Code Example

Compare against a value that can change the result, or remove the condition.

```ballerina
public function main() {
   int a = 1;
   boolean b = a < 0;
}
```

### Operations should not always evaluate to the same value

| Property      | Description                                                  |
|---------------|--------------------------------------------------------------|
| **Rule ID**   | ballerina:9                                                  |
| **Rule Kind** | Code Smell                                                   |
| **Severity**  | Low                                                          |
| **CWE**       | [CWE-1164](https://cwe.mitre.org/data/definitions/1164.html) |

An operation always evaluates to one of its operands.

The operation has no effect: it always returns one of its operands, as in `a || false`, `a && true`, `a & -1` or `a | 0`, or uses the same operand on both sides, as in `a || a`. It makes the code harder to read and may hide a mistake.

**How to fix:** Replace the operation with the operand it always evaluates to.

#### Noncompliant Code Example

```ballerina
public function main() {
   boolean a = true;
   boolean b = a || false; // Noncompliant: always evaluates to `a`
}
```

#### Compliant Code Example

Use the operand, or the operand that was intended.

```ballerina
public function main() {
   boolean a = true;
   boolean b = a;
}
```

### Variables should not be assigned to themselves

| Property      | Description                                                  |
|---------------|--------------------------------------------------------------|
| **Rule ID**   | ballerina:10                                                 |
| **Rule Kind** | Code Smell                                                   |
| **Severity**  | Low                                                          |
| **CWE**       | [CWE-1164](https://cwe.mitre.org/data/definitions/1164.html) |

A variable or field is assigned to itself.

Assigning a variable to itself has no effect. It is usually a typo, where a different variable or field was intended on one side of the assignment.

**How to fix:** Remove the assignment, or assign the value to the variable or field that was intended.

#### Noncompliant Code Example

```ballerina
public function main() {
   int x = 5;
   x = x; // Noncompliant
}
```

#### Compliant Code Example

Assign the intended value, or remove the assignment.

```ballerina
public function main() {
   int x = 5;
   int y = 10;
   x = y;
}
```

### Unused private class fields should be removed

| Property      | Description                                                |
|---------------|------------------------------------------------------------|
| **Rule ID**   | ballerina:11                                               |
| **Rule Kind** | Code Smell                                                 |
| **Severity**  | Low                                                        |
| **CWE**       | [CWE-561](https://cwe.mitre.org/data/definitions/561.html) |

A private class field is declared but never used.

A private field that is never read or written outside its own declaration does not contribute to the behavior of the class, and adds maintenance overhead.

**How to fix:** Remove the field, or use it in the class.

#### Noncompliant Code Example

```ballerina
class A {
  private int[] a = [];
  private int[] b = []; // Noncompliant: "b" is never used

  function foo() {
    self.a = [2];
  }
}

public function main() {
  A a = new A();
}
```

#### Compliant Code Example

Remove the unused private fields/methods. If the field/method is intended for future use or completeness, consider documenting, refactoring the class to use it, or introducing it when ready to implement the rest.

```ballerina
class A {
  private int[] a = [];

  function foo() {
      self.a = [2];
  }
}

public function main() {
  A a = new A();
}
```

### Range expressions should not be empty

| Property      | Description                                                |
|---------------|------------------------------------------------------------|
| **Rule ID**   | ballerina:12                                               |
| **Rule Kind** | Code Smell                                                 |
| **Severity**  | Low                                                        |
| **CWE**       | [CWE-561](https://cwe.mitre.org/data/definitions/561.html) |

A range expression's bounds produce no elements.

A range whose lower bound is greater than its upper bound, or for the exclusive `..<` operator greater than or equal to it, never produces any elements. Any loop or operation over it is dead code, which usually means the bounds are swapped.

**How to fix:** Correct the bounds so that the range produces elements, or remove the range expression.

#### Noncompliant Code Example

```ballerina
import ballerina/io;

public function main() {
   foreach int i in 9...0 { // Noncompliant
       io:println(i);
   }
}
```

#### Compliant Code Example

Ensure the range expression counter moves in the correct direction according to the desired iteration. Use the correct range or adjust the range expression logic to achieve the intended behavior.

```ballerina
import ballerina/io;

public function main() {
   foreach int i in 0...9 {
       io:println(i);
   }
}
```

### Secrets should not be hard-coded

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina:13                                                                                                           |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | High                                                                                                                   |
| **CWE**               | [CWE-798](https://cwe.mitre.org/data/definitions/798.html), [CWE-259](https://cwe.mitre.org/data/definitions/259.html) |
| **OWASP Top 10:2025** | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                          |

A secret such as a password, API key or token is written in the source as a literal or a constant.

A secret in source code, whether a literal, a constant, an expression built only from them, a lang library conversion of one (`trim`, `toLowerAscii`, `toUpperAscii`, `toBytes`, `toBase64`, `toBase16`), or the default value of a configurable variable, is exposed to anyone with access to the code or its history. Rotating a compromised secret then requires a code change and a redeploy.

The rule does not report the following:

- Values computed at run time are not reported, except a lang library conversion of a fixed value, such as `fixedValue.trim()`.
- A password is reported unless it is a placeholder; other secrets, such as API keys and tokens, only when the value looks generated (at least 8 characters, not just words, and random enough).
- Placeholders such as empty values, `${...}` or `{{...}}` references, "changeme" or "xxxxxxxx" are never reported.

**How to fix:** Remove the secret from the source: read it from a configurable variable without a default value, or from a secret store.

#### Noncompliant Code Example

```ballerina
const string API_KEY = "a1b2c3d4"; // Noncompliant

public function main() {
    string password = "mySecurePassword123"; // Noncompliant
    string serviceUrl = "https://admin:admin123@api.example.com"; // Noncompliant
}
```

#### Compliant Code Example

Read secrets from configurable variables so their values are supplied at deployment rather than stored in the source.

```ballerina
configurable string password = ?;
configurable string serviceUrl = ?;

public function main() {
    connect(serviceUrl, password);
}
```

### Secrets should be read from configurable variables

| Property              | Description                                                                                   |
|-----------------------|-----------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina:14                                                                                  |
| **Rule Kind**         | Vulnerability                                                                                 |
| **Severity**          | Medium                                                                                        |
| **CWE**               | [CWE-798](https://cwe.mitre.org/data/definitions/798.html)                                    |
| **OWASP Top 10:2025** | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/) |

A secret is taken from a non-configurable variable that holds a fixed value.

A secret held in a non-configurable variable with a fixed value, such as a variable initialized with a literal and never assigned again, is reused in every environment. It cannot be rotated or overridden without changing and redeploying the code.

The rule does not report the following:

- A configurable variable is not reported, and neither is a value computed at run time, except a lang library conversion of a fixed value, such as `fixedValue.trim()`.
- A password is reported unless it is a placeholder; other secrets, such as API keys and tokens, only when the value looks generated.
- Placeholders such as empty values, `${...}` or `{{...}}` references, "changeme" or "xxxxxxxx" are never reported.

**How to fix:** Read the secret from a configurable variable without a default value, or from a secret store.

#### Noncompliant Code Example

```ballerina
string defaultValue = "password";

public type Credential record {
    string username;
    string password;
};

public function main() {
    string password = defaultValue; // Noncompliant
    Credential credential = {username: "admin", password: defaultValue}; // Noncompliant
}
```

#### Compliant Code Example

Declare the secret as a configurable variable and reference it wherever the secret is needed.

```ballerina
configurable string password = ?;

public type Credential record {
    string username;
    string password;
};

public function main() {
    Credential credential = {username: "admin", password};
}
```

## Library rules

### Insecure cipher modes and padding schemes should not be used

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/crypto:1                                                                                                     |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | High                                                                                                                   |
| **CWE**               | [CWE-327](https://cwe.mitre.org/data/definitions/327.html), [CWE-780](https://cwe.mitre.org/data/definitions/780.html) |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                            |

An encryption operation uses a cipher mode or padding scheme that is known to be insecure.

Cipher modes such as ECB encrypt identical plaintext blocks to identical ciphertext blocks, revealing structure in the data, and padding schemes such as PKCS#1 v1.5 are open to padding oracle attacks that recover plaintext.

**How to fix:** Use an authenticated mode such as GCM, and OAEP padding for RSA.

#### Noncompliant Code Example

AES: ECB mode encrypts identical plaintext blocks to identical ciphertext blocks, which reveals patterns in the data.

```ballerina
import ballerina/crypto;

byte[] cipherText = check crypto:encryptAesEcb(data, key); // Noncompliant
```

AES: CBC mode does not authenticate the ciphertext, so it is open to padding oracle attacks unless an integrity check is added.

```ballerina
import ballerina/crypto;

byte[] cipherText = check crypto:encryptAesCbc(data, key, initialVector); // Noncompliant
```

RSA: `PKCS1v1.5` padding is open to padding oracle attacks.

```ballerina
import ballerina/crypto;

// Default padding is PKCS1
byte[] cipherText = check crypto:encryptRsaEcb(data, publicKey); // Noncompliant

cipherText = check crypto:encryptRsaEcb(data, publicKey, crypto:PKCS1); // Noncompliant
```

#### Compliant Code Example

AES: use GCM mode, which authenticates the ciphertext as well as encrypting it.

```ballerina
import ballerina/crypto;

byte[] cipherText = check crypto:encryptAesGcm(data, key, initialVector);
```

RSA: use `OAEP` padding with a SHA-2 digest, such as `OAEPWithSHA256AndMGF1`, `OAEPwithSHA384andMGF1` or `OAEPwithSHA512andMGF1`, rather than `OAEPwithMD5andMGF1` or `OAEPWithSHA1AndMGF1`.

```ballerina
import ballerina/crypto;

byte[] cipherText = check crypto:encryptRsaEcb(data, publicKey, crypto:OAEPWithSHA256AndMGF1);
```

### Password hashes should not be computed with a low work factor

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/crypto:2                                                                                                     |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | High                                                                                                                   |
| **CWE**               | [CWE-916](https://cwe.mitre.org/data/definitions/916.html), [CWE-327](https://cwe.mitre.org/data/definitions/327.html) |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                            |

A password hashing function is configured with a work factor too low to resist brute-force attacks.

A password hashing function such as BCrypt or Argon2 is only as strong as its cost parameters. Configured with too low a work factor, too little memory, or too few iterations, it degrades into a fast hash that an attacker who obtains the hashes can test billions of candidates against.

**How to fix:** Use a BCrypt work factor of at least 10, or Argon2id with at least 19456 KiB of memory and 2 iterations.

#### Noncompliant Code Example

BCrypt: a work factor below 10 is too low to resist brute-force attacks.

```ballerina
import ballerina/crypto;
import ballerina/io;

public function main() returns error? {
    string password = "mySecurePassword123";
    string hashedPassword = check crypto:hashBcrypt(password, 4); // Noncompliant: work factor is too low
    io:println("Hashed Password: ", hashedPassword);
}
```

Argon2: less than 19,456 KiB of memory is too little to resist brute-force attacks.

```ballerina
import ballerina/crypto;
import ballerina/io;

public function main() returns error? {
    string password = "mySecurePassword123";
    string hashedPassword = check crypto:hashArgon2(password, memory = 4096); // Noncompliant: memory configuration is too low
    io:println("Hashed Password: ", hashedPassword);
}
```

#### Compliant Code Example

BCrypt: use a work factor of at least 10.

```ballerina
import ballerina/crypto;
import ballerina/io;

public function hashPassword() returns error? {
    string password = "mySecurePassword123";
    // Using sufficient work factor (14 or higher for better security)
    string hashedPassword = check crypto:hashBcrypt(password, 14);
    io:println("Hashed Password: ", hashedPassword);
}
```

Argon2: use at least 19,456 KiB of memory and 2 iterations.

```ballerina
import ballerina/crypto;
import ballerina/io;

public function hashPassword() returns error? {
    string password = "mySecurePassword123";
    // Using recommended parameters: sufficient memory, iterations, and parallelism
    string hashedPassword = check crypto:hashArgon2(password, iterations = 3, memory = 65536, parallelism = 4);
    io:println("Hashed Password: ", hashedPassword);
}
```

### Initialization vectors should not be hard-coded

| Property              | Description                                                                                 |
|-----------------------|---------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/crypto:3                                                                          |
| **Rule Kind**         | Vulnerability                                                                               |
| **Severity**          | High                                                                                        |
| **CWE**               | [CWE-323](https://cwe.mitre.org/data/definitions/323.html)                                  |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/) |

An AES-CBC or AES-GCM encryption operation uses a hard-coded initialization vector.

A hard-coded initialization vector is likely to be reused across encryptions with the same key. In GCM, reusing an initialization vector repeats the keystream, which can let an attacker recover plaintext by combining ciphertexts and can expose the authentication key. In CBC, a fixed initialization vector makes identical plaintext prefixes produce identical ciphertext.

**How to fix:** Generate a fresh, random initialization vector for every encryption.

#### Noncompliant Code Example

AES-GCM: the initialization vector is hard-coded, so every encryption with the key reuses it.

```ballerina
import ballerina/crypto;

public function encryptData(string data, byte[16] key) returns byte[]|error {
    byte[16] initialVector = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]; // Noncompliant
    byte[] dataBytes = data.toBytes();
    return crypto:encryptAesGcm(dataBytes, key, initialVector);
}
```

AES-CBC: the initialization vector is hard-coded, so every encryption with the key reuses it.

```ballerina
import ballerina/crypto;

public function encryptMessage(string message, byte[16] key) returns byte[]|error {
    byte[16] nonce = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]; // Noncompliant: static nonce
    byte[] messageBytes = message.toBytes();
    return crypto:encryptAesCbc(messageBytes, key, nonce);
}
```

#### Compliant Code Example

AES-GCM: generate a new initialization vector for each encryption, and return it with the ciphertext, as decryption needs it. `random:createIntInRange` is not cryptographically secure, so use a secure random source in production code.

```ballerina
import ballerina/crypto;
import ballerina/random;

public function encryptData(string data, byte[16] key) returns [byte[], byte[16]]|error {
    byte[16] initialVector = [];
    foreach int i in 0...15 {
        initialVector[i] = <byte>(check random:createIntInRange(0, 256));
    }
    byte[] dataBytes = data.toBytes();
    byte[] encryptedData = check crypto:encryptAesGcm(dataBytes, key, initialVector);
    return [encryptedData, initialVector];
}
```

AES-CBC: generate a new, unpredictable initialization vector for each encryption, and return it with the ciphertext, as decryption needs it. `random:createIntInRange` is not cryptographically secure, so use a secure random source in production code.

```ballerina
import ballerina/crypto;
import ballerina/random;

public function encryptMessage(string message, byte[16] key) returns [byte[], byte[16]]|error {
    // Generate a new IV for each encryption
    byte[16] nonce = [];
    foreach int i in 0...15 {
        nonce[i] = <byte>(check random:createIntInRange(0, 256));
    }
    byte[] messageBytes = message.toBytes();
    byte[] encryptedData = check crypto:encryptAesCbc(messageBytes, key, nonce);
    return [encryptedData, nonce];
}
```

### Weak hashing and signature algorithms should not be used

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/crypto:4                                                                                                     |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | Medium                                                                                                                 |
| **CWE**               | [CWE-327](https://cwe.mitre.org/data/definitions/327.html), [CWE-328](https://cwe.mitre.org/data/definitions/328.html) |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                            |

A hashing or digital signature operation uses the MD5 or SHA-1 algorithm.

Practical collision attacks exist against MD5 and SHA-1, so a digest or signature built on either no longer establishes what was hashed or signed. An attacker can produce a second input with the same digest, letting tampered content pass an integrity check or carry a signature made for other content.

**How to fix:** Use SHA-256 or stronger for hashing and signing.

#### Noncompliant Code Example

```ballerina
import ballerina/crypto;

public function digestAndSign(crypto:PrivateKey privateKey) returns byte[]|error {
    byte[] digest = crypto:hashMd5("payload".toBytes()); // Noncompliant
    return crypto:signRsaSha1(digest, privateKey); // Noncompliant
}
```

#### Compliant Code Example

Use SHA-256 or stronger for hashing and signing.

```ballerina
import ballerina/crypto;

public function digestAndSign(crypto:PrivateKey privateKey) returns byte[]|error {
    byte[] digest = crypto:hashSha256("payload".toBytes());
    return crypto:signRsaSha256(digest, privateKey);
}
```

### Key material should not be hard-coded

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/crypto:5                                                                                                     |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | High                                                                                                                   |
| **CWE**               | [CWE-321](https://cwe.mitre.org/data/definitions/321.html), [CWE-798](https://cwe.mitre.org/data/definitions/798.html) |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                            |

A cryptographic operation uses key material that is hard-coded in the source.

Key material embedded in the source is present in the repository, every clone, build artefacts and images built from them. It cannot be rotated without a code change and is identical across every environment.

**How to fix:** Declare the key as a configurable variable supplied at deployment, or read it from a key store.

#### Noncompliant Code Example

```ballerina
import ballerina/crypto;

public function sign() returns byte[]|error {
    byte[] key = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
    return crypto:hmacSha256("payload".toBytes(), key); // Noncompliant
}
```

#### Compliant Code Example

Declare the key as a configurable variable supplied at deployment, or read it from a key store.

```ballerina
import ballerina/crypto;

configurable byte[] & readonly key = ?;

public function sign() returns byte[]|error {
    return crypto:hmacSha256("payload".toBytes(), key);
}
```

### Weak symmetric algorithms should not be used for PGP encryption

| Property              | Description                                                                                 |
|-----------------------|---------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/crypto:6                                                                          |
| **Rule Kind**         | Vulnerability                                                                               |
| **Severity**          | High                                                                                        |
| **CWE**               | [CWE-327](https://cwe.mitre.org/data/definitions/327.html)                                  |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/) |

A PGP encryption operation uses a weak symmetric key algorithm or no encryption.

The PGP symmetric key algorithm decides the strength of the message encryption. DES, Triple DES, IDEA, Blowfish, CAST5 and SAFER have block or key sizes too small to resist current attacks, and NULL performs no encryption at all.

**How to fix:** Use AES-256, or leave the option unset to take the library default.

#### Noncompliant Code Example

```ballerina
import ballerina/crypto;

public function encrypt() returns byte[]|error {
    return crypto:encryptPgp("payload".toBytes(), "public_key.asc", { // Noncompliant
        symmetricKeyAlgorithm: crypto:TRIPLE_DES
    });
}
```

#### Compliant Code Example

Use AES-256, or leave the option unset to take the library default.

```ballerina
import ballerina/crypto;

public function encrypt() returns byte[]|error {
    return crypto:encryptPgp("payload".toBytes(), "public_key.asc", {
        symmetricKeyAlgorithm: crypto:AES_256
    });
}
```

### Integrity protection should not be disabled for PGP encryption

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/crypto:7                                                                                                     |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | High                                                                                                                   |
| **CWE**               | [CWE-353](https://cwe.mitre.org/data/definitions/353.html), [CWE-354](https://cwe.mitre.org/data/definitions/354.html) |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                            |

A PGP encryption operation disables the integrity check.

PGP encryption carries a modification detection code that lets the recipient detect a ciphertext altered in transit. Disabling it lets an attacker modify the decrypted message without detection and enables chosen-ciphertext attacks.

**How to fix:** Leave `withIntegrityCheck` at its default of `true`.

#### Noncompliant Code Example

```ballerina
import ballerina/crypto;

public function encrypt() returns byte[]|error {
    return crypto:encryptPgp("payload".toBytes(), "public_key.asc", { // Noncompliant
        withIntegrityCheck: false
    });
}
```

#### Compliant Code Example

Leave `withIntegrityCheck` at its default of `true`.

```ballerina
import ballerina/crypto;

public function encrypt() returns byte[]|error {
    return crypto:encryptPgp("payload".toBytes(), "public_key.asc");
}
```

### Short authentication tags should not be used for AES-GCM encryption

| Property              | Description                                                                                 |
|-----------------------|---------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/crypto:8                                                                          |
| **Rule Kind**         | Vulnerability                                                                               |
| **Severity**          | Medium                                                                                      |
| **CWE**               | [CWE-327](https://cwe.mitre.org/data/definitions/327.html)                                  |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/) |

An AES-GCM operation uses an authentication tag shorter than 96 bits.

The GCM authentication tag is what the recipient checks to know the ciphertext was not altered, and its length sets the work required to forge one. A tag shorter than 96 bits weakens authentication, and the runtime rejects such sizes, so the call fails.

**How to fix:** Use the default 128-bit tag.

#### Noncompliant Code Example

```ballerina
import ballerina/crypto;

public function encrypt(byte[] key, byte[] iv) returns byte[]|error {
    return crypto:encryptAesGcm("payload".toBytes(), key, iv, crypto:NONE, 32); // Noncompliant
}
```

#### Compliant Code Example

Use the default 128-bit tag.

```ballerina
import ballerina/crypto;

public function encrypt(byte[] key, byte[] iv) returns byte[]|error {
    return crypto:encryptAesGcm("payload".toBytes(), key, iv, crypto:NONE, 128);
}
```

### Verification results should not be discarded

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/crypto:9                                                                                                     |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | High                                                                                                                   |
| **CWE**               | [CWE-347](https://cwe.mitre.org/data/definitions/347.html), [CWE-252](https://cwe.mitre.org/data/definitions/252.html) |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                            |

The result of a signature, password hash or MAC verification is discarded.

Signature, password hash and constant-time MAC verification functions return a boolean that says whether the check passed; they do not fail when it does not. Discarding that result means the check runs and establishes nothing, so a forged message or a wrong password is accepted.

**How to fix:** Bind the result and act on it.

#### Noncompliant Code Example

```ballerina
import ballerina/crypto;

public function verify(byte[] payload, byte[] signature, crypto:PublicKey publicKey) returns error? {
    boolean _ = check crypto:verifyRsaSha256Signature(payload, signature, publicKey); // Noncompliant
}
```

#### Compliant Code Example

Bind the result and act on it.

```ballerina
import ballerina/crypto;

public function verify(byte[] payload, byte[] signature, crypto:PublicKey publicKey) returns error? {
    boolean verified = check crypto:verifyRsaSha256Signature(payload, signature, publicKey);
    if !verified {
        return error("signature verification failed");
    }
}
```

### Publicly writable directories should not be used for file operations

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/file:1                                                                                                       |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | Medium                                                                                                                 |
| **CWE**               | [CWE-377](https://cwe.mitre.org/data/definitions/377.html), [CWE-379](https://cwe.mitre.org/data/definitions/379.html) |
| **OWASP Top 10:2025** | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                              |

A file operation uses a publicly writable directory, such as the system temporary directory.

Any local user can read, replace or remove files in a publicly writable directory, which allows information disclosure and opens the operation to symlink and race-condition attacks.

**How to fix:** Use a directory that only this application can write to.

#### Noncompliant Code Example

```ballerina
import ballerina/file;
import ballerina/os;

public function main() returns error? {
    string tempFolderPath = os:getEnv("TMP"); // Noncompliant
    check file:create(tempFolderPath + "/myfile.txt");
}
```

#### Compliant Code Example

Use a directory that only this application can write to.

```ballerina
import ballerina/file;

public function main() returns error? {
    check file:create("./myDirectory/myfile.txt");
}
```

### File function calls should not be vulnerable to path injection attacks

| Property              | Description                                                                               |
|-----------------------|-------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/file:2                                                                          |
| **Rule Kind**         | Vulnerability                                                                             |
| **Severity**          | High                                                                                      |
| **CWE**               | [CWE-22](https://cwe.mitre.org/data/definitions/22.html)                                  |
| **OWASP Top 10:2025** | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/) |

A path passed to a file operation is built by concatenation and may include untrusted input.

When user input is concatenated into a path passed to a file operation, an attacker can supply traversal sequences such as `../` to read, write or delete files outside the intended directory.

**How to fix:** Resolve the path with `file:getAbsolutePath` and `file:normalizePath`, and check that it stays within the intended directory.

#### Noncompliant Code Example

```ballerina
import ballerina/file;
import ballerina/http;

listener http:Listener endpoint = new (8080);
string targetDirectory = "./path/to/target/directory/";

service / on endpoint {
    resource function delete files(string fileName) returns string|error {
        check file:remove(targetDirectory + fileName); // Noncompliant
        return "File deleted";
    }
}
```

#### Compliant Code Example

Resolve the path and check that it stays within the intended directory.

```ballerina
import ballerina/file;
import ballerina/http;

listener http:Listener endpoint = new (8080);
string targetDirectory = "./path/to/target/directory/";

service / on endpoint {
    resource function delete files(string fileName) returns string|error {
        // Retrieve the normalized absolute path of the user provided file
        string absoluteUserFilePath = check file:getAbsolutePath(targetDirectory + fileName);
        string normalizedAbsoluteUserFilePath = check file:normalizePath(absoluteUserFilePath, file:CLEAN);

        // Retrieve the normalized absolute paths of the file's parent directory and the target directory
        string parentDirectoryPath = check file:normalizePath(
            check file:parentPath(normalizedAbsoluteUserFilePath), file:CLEAN);
        string targetDirectoryPath = check file:normalizePath(
            check file:getAbsolutePath(targetDirectory), file:CLEAN);

        // Reject paths outside the target directory before probing them, so the response does not reveal which files exist
        // Compare exactly, since a case-insensitive match can accept another directory on a case-sensitive filesystem
        if parentDirectoryPath != targetDirectoryPath {
            return "Entry is not in the target directory!";
        }

        if !check file:test(normalizedAbsoluteUserFilePath, file:EXISTS) {
            return "File does not exist!";
        }

        check file:remove(normalizedAbsoluteUserFilePath);
        return "File deleted";
    }
}
```

### Resources should not use the "default" accessor

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:1                                                                                                       |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | Medium                                                                                                                 |
| **CWE**               | [CWE-352](https://cwe.mitre.org/data/definitions/352.html), [CWE-749](https://cwe.mitre.org/data/definitions/749.html) |
| **OWASP Top 10:2025** | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                              |

A resource is declared with the `default` accessor, so it responds to every HTTP method.

A resource declared with the `default` accessor answers every HTTP method, including ones it was never meant to serve, which widens the attack surface and can expose state-changing behaviour to requests that bypass method-based protections.

**How to fix:** Declare only the accessors the resource is intended to support.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

listener http:Listener endpoint = new (8080);

service / on endpoint {
    resource function default deleteRequest(http:Request clientRequest, string username) returns string { // Noncompliant: all HTTP methods are allowed
        // state of the application will be changed here
        return "User deleted";
    }
}
```

#### Compliant Code Example

Declare the accessor the resource serves, such as `delete`, instead of `default`.

```ballerina
import ballerina/http;

listener http:Listener endpoint = new (8080);

service / on endpoint {
    resource function delete deleteRequest(http:Request clientRequest, string username) returns string {
        // state of the application will be changed here
        return "User deleted";
    }
}
```

### Cross-Origin Resource Sharing should not allow every origin

| Property              | Description                                                                                       |
|-----------------------|---------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:2                                                                                  |
| **Rule Kind**         | Vulnerability                                                                                     |
| **Severity**          | Medium                                                                                            |
| **CWE**               | [CWE-942](https://cwe.mitre.org/data/definitions/942.html)                                        |
| **OWASP Top 10:2025** | [A02 Security Misconfiguration](https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/) |

A Cross-Origin Resource Sharing configuration accepts requests from any origin.

Allowing any origin lets scripts on arbitrary websites read responses from the service, defeating the browser's same-origin protection for every endpoint that returns data without requiring credentials.

**How to fix:** Configure the specific origins that are trusted.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

listener http:Listener endpoint = new (8080);

service / on endpoint {
    @http:ResourceConfig {
        cors: {
            allowOrigins: ["*"] // Noncompliant
        }
    }

    resource function get example() returns http:Response|error? {
        // Return response
    }
}
```

#### Compliant Code Example

Allow only the origins that are trusted.

```ballerina
import ballerina/http;

listener http:Listener endpoint = new (8080);

service / on endpoint {
    @http:ResourceConfig {
        cors: {
            allowOrigins: ["trusted.example.com"] // Compliant
        }
    }

    resource function get example() returns http:Response|error? {
        // Return response
    }
}
```

### Server-side requests should not be vulnerable to traversing attacks

| Property              | Description                                                                               |
|-----------------------|-------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:3                                                                          |
| **Rule Kind**         | Vulnerability                                                                             |
| **Severity**          | High                                                                                      |
| **CWE**               | [CWE-918](https://cwe.mitre.org/data/definitions/918.html)                                |
| **OWASP Top 10:2025** | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/) |

A server-side request is sent to a URL derived from user input.

When user-controlled input determines the target of a server-side request, an attacker can direct the service at internal addresses, cloud metadata endpoints, or arbitrary external hosts, using it as a proxy to reach systems that are otherwise unreachable.

**How to fix:** Validate the target against an allow-list of permitted hosts.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

service /api/v1 on new http:Listener(8080) {
    resource function get users(string id) returns http:Response|error {
        http:Client userClient = check new ("http://example.com");
        // User input is used directly in the URL
        return userClient->/users/[id]; // Noncompliant
    }
}
```

#### Compliant Code Example

Validate the user input before using it in the request path.

```ballerina
import ballerina/http;

service /api/v1 on new http:Listener(8080) {
    resource function get users(string id) returns http:Response|error {
        // Validate the user input
        string validatedId = check getValidatedId(id);
        http:Client userClient = check new ("http://example.com");
        return userClient->/users/[validatedId];
    }
}
```

### HTTP request redirections should not be open to forging attacks

| Property              | Description                                                                               |
|-----------------------|-------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:4                                                                          |
| **Rule Kind**         | Vulnerability                                                                             |
| **Severity**          | Medium                                                                                    |
| **CWE**               | [CWE-601](https://cwe.mitre.org/data/definitions/601.html)                                |
| **OWASP Top 10:2025** | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/) |

A redirect target is derived from user input.

When user-controlled input determines a redirect target, an attacker can craft a link on the trusted domain that sends victims to a site under their control, which is widely used for phishing and credential theft.

**How to fix:** Validate the target against an allow-list, or accept only relative paths.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

service /api/v1 on new http:Listener(8080) {
    resource function get redirect(string location) returns http:TemporaryRedirect {
        return {
            headers: {
                // User input is used directly in the Location header
                "Location": location // Noncompliant
            }
        };
    }
}
```

#### Compliant Code Example

Validate the user input before using it as the redirect target.

```ballerina
import ballerina/http;

service /api/v1 on new http:Listener(8080) {
    resource function get redirect(string location) returns http:TemporaryRedirect|error {
        // Validate the user input
        string validatedLocation = check getValidatedLocation(location);
        return {
            headers: {
                "Location": validatedLocation
            }
        };
    }
}
```

### Credentials should not be allowed with a wildcard CORS origin

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:5                                                                                                       |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | Medium                                                                                                                 |
| **CWE**               | [CWE-942](https://cwe.mitre.org/data/definitions/942.html), [CWE-346](https://cwe.mitre.org/data/definitions/346.html) |
| **OWASP Top 10:2025** | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)                              |

A Cross-Origin Resource Sharing configuration allows credentials while accepting any origin.

Combining a wildcard origin with `allowCredentials: true` invites any site to send credentialed cross-origin requests. Browsers refuse to expose such responses to the calling script, but simple requests still carry the user's cookies and can trigger state-changing behaviour (cross-site request forgery), and a non-browser client is not bound by the restriction at all.

**How to fix:** List the trusted origins explicitly when credentials are allowed.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

@http:ServiceConfig {
    cors: {
        allowOrigins: ["*"],
        allowCredentials: true // Noncompliant
    }
}
service /api on new http:Listener(9090) {
}
```

#### Compliant Code Example

Name the origins that are allowed to send credentials.

```ballerina
import ballerina/http;

@http:ServiceConfig {
    cors: {
        allowOrigins: ["https://app.example.com"],
        allowCredentials: true
    }
}
service /api on new http:Listener(9090) {
}
```

### TLS certificate and host name validation should not be disabled

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:6                                                                                                       |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | High                                                                                                                   |
| **CWE**               | [CWE-295](https://cwe.mitre.org/data/definitions/295.html), [CWE-297](https://cwe.mitre.org/data/definitions/297.html) |
| **OWASP Top 10:2025** | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                          |

A client secure socket disables certificate or host name validation.

`enable: false` on a client secure socket keeps the TLS channel but trusts any certificate, and `verifyHostName: false` accepts a valid certificate issued for a different host. Either way, anyone able to intercept the connection can impersonate the server and read or alter the traffic.

**How to fix:** Configure a trust store or certificate and keep host name verification enabled.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

http:Client apiClient = check new ("https://api.example.com", secureSocket = {
    enable: false, // Noncompliant
    verifyHostName: false // Noncompliant
});
```

#### Compliant Code Example

Leave both at their defaults and supply the certificate the server presents.

```ballerina
import ballerina/http;

http:Client apiClient = check new ("https://api.example.com", secureSocket = {
    cert: "/path/to/public.crt"
});
```

### Weak TLS protocol versions should not be enabled

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:7                                                                                                       |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | Medium                                                                                                                 |
| **CWE**               | [CWE-326](https://cwe.mitre.org/data/definitions/326.html), [CWE-327](https://cwe.mitre.org/data/definitions/327.html) |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                            |

A secure socket enables a weak TLS protocol version.

SSL 3.0, TLS 1.0 and TLS 1.1 are deprecated and rely on weak handshake primitives that are open to downgrade and padding-oracle attacks. Enabling any of them in a secure socket's `versions` allows a connection to be negotiated over a broken protocol.

**How to fix:** Enable only TLS 1.2 and TLS 1.3.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

http:Client apiClient = check new ("https://api.example.com", secureSocket = {
    cert: "/path/to/public.crt",
    protocol: {
        name: http:TLS,
        versions: ["TLSv1.0", "TLSv1.1"] // Noncompliant
    }
});
```

#### Compliant Code Example

Name only TLS 1.2 and TLS 1.3, or leave `protocol` unset and take the runtime's defaults.

```ballerina
import ballerina/http;

http:Client apiClient = check new ("https://api.example.com", secureSocket = {
    cert: "/path/to/public.crt",
    protocol: {
        name: http:TLS,
        versions: ["TLSv1.2", "TLSv1.3"]
    }
});
```

### Authorization headers should not be forwarded across redirects

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:8                                                                                                       |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | Medium                                                                                                                 |
| **CWE**               | [CWE-200](https://cwe.mitre.org/data/definitions/200.html), [CWE-522](https://cwe.mitre.org/data/definitions/522.html) |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                            |

A client forwards authorization headers when following redirects.

With `allowAuthHeaders: true`, a client that follows redirects resends its `Authorization` and `Proxy-Authorization` headers to whatever host the redirect names. A compromised or misconfigured upstream can harvest the client's credentials by redirecting to a host it controls.

**How to fix:** Leave authorization headers stripped on redirect.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

http:Client apiClient = check new ("https://api.example.com", followRedirects = {
    enabled: true,
    allowAuthHeaders: true // Noncompliant
});
```

#### Compliant Code Example

Leave `allowAuthHeaders` at its default of `false` and authenticate to the redirect target explicitly if that is genuinely required.

```ballerina
import ballerina/http;

http:Client apiClient = check new ("https://api.example.com", followRedirects = {
    enabled: true
});
```

### Cookies should be created with the "secure" and "httpOnly" flags

| Property              | Description                                                                                                              |
|-----------------------|--------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:9                                                                                                         |
| **Rule Kind**         | Vulnerability                                                                                                            |
| **Severity**          | Medium                                                                                                                   |
| **CWE**               | [CWE-614](https://cwe.mitre.org/data/definitions/614.html), [CWE-1004](https://cwe.mitre.org/data/definitions/1004.html) |
| **OWASP Top 10:2025** | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                            |

A cookie is created without both the secure and httpOnly flags set.

Both flags default to `false`. Without `secure` a cookie is also sent over plaintext HTTP, where anyone on the path can read it; without `httpOnly` it is readable from JavaScript, turning any cross-site scripting flaw into session theft.

**How to fix:** Set both flags on cookies sent in responses.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

function createSessionCookie(string sessionId) returns http:Cookie {
    return new ("session", sessionId); // Noncompliant
}
```

#### Compliant Code Example

Set both flags when creating a cookie.

```ballerina
import ballerina/http;

function createSessionCookie(string sessionId) returns http:Cookie {
    return new ("session", sessionId, secure = true, httpOnly = true);
}
```

### TLS validation should not be disabled on authentication provider clients

| Property              | Description                                                                                   |
|-----------------------|-----------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:10                                                                             |
| **Rule Kind**         | Vulnerability                                                                                 |
| **Severity**          | High                                                                                          |
| **CWE**               | [CWE-295](https://cwe.mitre.org/data/definitions/295.html)                                    |
| **OWASP Top 10:2025** | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/) |

An authentication provider client disables TLS certificate validation.

The clients that fetch tokens, introspect them or download JSON Web Key Sets carry their own secure socket. Setting `disable: true` there accepts the identity provider's response from any host able to answer, which undermines every authentication decision made from it.

**How to fix:** Keep TLS validation enabled on authentication provider clients.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

configurable string clientSecret = ?;

http:Client apiClient = check new ("https://api.example.com", auth = {
    tokenUrl: "https://idp.example.com/token",
    clientId: "client-id",
    clientSecret: clientSecret,
    clientConfig: {secureSocket: {disable: true}} // Noncompliant
});
```

#### Compliant Code Example

Validate the certificate on the authentication provider's client too.

```ballerina
import ballerina/http;

configurable string clientSecret = ?;

http:Client apiClient = check new ("https://api.example.com", auth = {
    tokenUrl: "https://idp.example.com/token",
    clientId: "client-id",
    clientSecret: clientSecret,
    clientConfig: {secureSocket: {cert: "/path/to/public.crt"}}
});
```

### JSON Web Token validators should verify the signature, issuer and audience

| Property              | Description                                                                                   |
|-----------------------|-----------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:11                                                                             |
| **Rule Kind**         | Vulnerability                                                                                 |
| **Severity**          | High                                                                                          |
| **CWE**               | [CWE-347](https://cwe.mitre.org/data/definitions/347.html)                                    |
| **OWASP Top 10:2025** | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/) |

A JSON Web Token validator omits signature, issuer or audience verification.

`signatureConfig`, `issuer` and `audience` are optional, and leaving one out removes a check rather than applying a safe default. Without `signatureConfig` any self-signed token is accepted; without `issuer` or `audience` a token genuinely issued for another service is accepted.

**How to fix:** Configure `signatureConfig`, `issuer` and `audience`.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

listener http:Listener securedListener = new (9443, secureSocket = {
    key: {certFile: "/path/to/public.crt", keyFile: "/path/to/private.key"}
});

@http:ServiceConfig {
    auth: [
        {
            jwtValidatorConfig: { // Noncompliant
                issuer: "wso2",
                audience: "ballerina"
            },
            scopes: ["admin"]
        }
    ]
}
service /api on securedListener {
}
```

#### Compliant Code Example

Configure the signature check and pin both the issuer and the audience.

```ballerina
import ballerina/http;

listener http:Listener securedListener = new (9443, secureSocket = {
    key: {certFile: "/path/to/public.crt", keyFile: "/path/to/private.key"}
});

@http:ServiceConfig {
    auth: [
        {
            jwtValidatorConfig: {
                issuer: "wso2",
                audience: "ballerina",
                signatureConfig: {certFile: "/path/to/public.crt"}
            },
            scopes: ["admin"]
        }
    ]
}
service /api on securedListener {
}
```

### Authenticated requests should be authorized with scopes

| Property              | Description                                                                               |
|-----------------------|-------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:12                                                                         |
| **Rule Kind**         | Vulnerability                                                                             |
| **Severity**          | Medium                                                                                    |
| **CWE**               | [CWE-862](https://cwe.mitre.org/data/definitions/862.html)                                |
| **OWASP Top 10:2025** | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/) |

A listener authentication configuration authenticates callers without requiring any authorization scopes.

A listener authentication configuration without `scopes` authorizes every caller it manages to authenticate, so any valid credential issued by the provider grants full access to the service.

**How to fix:** Require the scopes each service or resource needs.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

listener http:Listener securedListener = new (9443, secureSocket = {
    key: {certFile: "/path/to/public.crt", keyFile: "/path/to/private.key"}
});

@http:ServiceConfig {
    auth: [
        { // Noncompliant
            jwtValidatorConfig: {
                issuer: "wso2",
                audience: "ballerina",
                signatureConfig: {certFile: "/path/to/public.crt"}
            }
        }
    ]
}
service /api on securedListener {
}
```

#### Compliant Code Example

Declare the scopes the service requires, at the service or the resource.

```ballerina
import ballerina/http;

listener http:Listener securedListener = new (9443, secureSocket = {
    key: {certFile: "/path/to/public.crt", keyFile: "/path/to/private.key"}
});

@http:ServiceConfig {
    auth: [
        {
            jwtValidatorConfig: {
                issuer: "wso2",
                audience: "ballerina",
                signatureConfig: {certFile: "/path/to/public.crt"}
            },
            scopes: ["admin"]
        }
    ]
}
service /api on securedListener {
}
```

### Credentials should not be accepted over a listener without TLS

| Property              | Description                                                                                 |
|-----------------------|---------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:13                                                                           |
| **Rule Kind**         | Vulnerability                                                                               |
| **Severity**          | High                                                                                        |
| **CWE**               | [CWE-319](https://cwe.mitre.org/data/definitions/319.html)                                  |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/) |

A service accepts credentials over a listener that has no TLS configuration.

A service that authenticates callers over a listener with no `secureSocket` receives tokens and passwords in the clear, where anyone on the network path can read and replay them.

**How to fix:** Configure TLS on the listener, or terminate TLS in front of it and bind the listener to a loopback address.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

listener http:Listener plainListener = new (9090);

@http:ServiceConfig {
    auth: [{jwtValidatorConfig: {issuer: "wso2", audience: "ballerina", signatureConfig: {certFile: "/path/to/public.crt"}}, scopes: ["admin"]}]
}
service /api on plainListener { // Noncompliant
}
```

#### Compliant Code Example

Give the listener a secure socket, or terminate TLS ahead of it and keep the plaintext listener unauthenticated.

```ballerina
import ballerina/http;

listener http:Listener securedListener = new (9090, secureSocket = {
    key: {certFile: "/path/to/public.crt", keyFile: "/path/to/private.key"}
});

@http:ServiceConfig {
    auth: [{jwtValidatorConfig: {issuer: "wso2", audience: "ballerina", signatureConfig: {certFile: "/path/to/public.crt"}}, scopes: ["admin"]}]
}
service /api on securedListener {
}
```

### Caller redirections should not be open to forging attacks

| Property              | Description                                                                               |
|-----------------------|-------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:14                                                                         |
| **Rule Kind**         | Vulnerability                                                                             |
| **Severity**          | Medium                                                                                    |
| **CWE**               | [CWE-601](https://cwe.mitre.org/data/definitions/601.html)                                |
| **OWASP Top 10:2025** | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/) |

A caller redirect target is derived from user input.

When user-controlled input determines the target passed to `Caller.redirect`, an attacker can craft a link on the trusted domain that sends victims to a site under their control, which is widely used for phishing and credential theft.

**How to fix:** Validate the target against an allow-list, or accept only relative paths.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

service / on new http:Listener(9090) {
    resource function get redirect(http:Caller caller, string target) returns error? {
        http:Response response = new;
        check caller->redirect(response, http:REDIRECT_FOUND_302, [target]); // Noncompliant
    }
}
```

#### Compliant Code Example

Redirect to a target the service chooses, or validate the caller's value against a set of permitted destinations.

```ballerina
import ballerina/http;

service / on new http:Listener(9090) {
    resource function get redirect(http:Caller caller, string target) returns error? {
        http:Response response = new;
        string destination = target == "docs" ? "https://example.com/docs" : "https://example.com/";
        check caller->redirect(response, http:REDIRECT_FOUND_302, [destination]);
    }
}
```

### Request bodies should not be accepted without a size limit

| Property              | Description                                                                   |
|-----------------------|-------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:15                                                             |
| **Rule Kind**         | Vulnerability                                                                 |
| **Severity**          | Medium                                                                        |
| **CWE**               | [CWE-770](https://cwe.mitre.org/data/definitions/770.html)                    |
| **OWASP Top 10:2025** | [A06 Insecure Design](https://owasp.org/Top10/2025/A06_2025-Insecure_Design/) |

A listener accepts request bodies of unlimited size.

A negative `maxEntityBodySize` removes the ceiling on incoming request bodies, so a single request can exhaust the service's memory.

**How to fix:** Set a limit that fits the largest body the service expects.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

listener http:Listener httpListener = new (9090, requestLimits = {
    maxEntityBodySize: -1 // Noncompliant
});
```

#### Compliant Code Example

Set a limit that reflects the largest body the service is meant to accept.

```ballerina
import ballerina/http;

listener http:Listener httpListener = new (9090, requestLimits = {
    maxEntityBodySize: 1048576
});
```

### Responses that require authentication should not be stored by shared caches

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:16                                                                                                      |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | Medium                                                                                                                 |
| **CWE**               | [CWE-524](https://cwe.mitre.org/data/definitions/524.html), [CWE-525](https://cwe.mitre.org/data/definitions/525.html) |
| **OWASP Top 10:2025** | [A02 Security Misconfiguration](https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/)                      |

A response that requires authentication may be stored by a shared cache.

The `@http:Cache` annotation emits `public` by default, so a response specific to one authenticated caller may be stored by a proxy or CDN and served to another.

**How to fix:** Mark the response private, or exclude it from storage with `noStore`.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

listener http:Listener securedListener = new (9443, secureSocket = {
    key: {certFile: "/path/to/public.crt", keyFile: "/path/to/private.key"}
});

@http:ServiceConfig {
    auth: [{fileUserStoreConfig: {}, scopes: ["admin"]}]
}
service /secured on securedListener {
    resource function get profile() returns @http:Cache {maxAge: 3600} json { // Noncompliant
        return {name: "user"};
    }
}
```

#### Compliant Code Example

Mark the response private, so only the requesting client's own cache may store it, or decline storage altogether.

```ballerina
import ballerina/http;

listener http:Listener securedListener = new (9443, secureSocket = {
    key: {certFile: "/path/to/public.crt", keyFile: "/path/to/private.key"}
});

@http:ServiceConfig {
    auth: [{fileUserStoreConfig: {}, scopes: ["admin"]}]
}
service /secured on securedListener {
    resource function get profile() returns @http:Cache {maxAge: 3600, isPrivate: true} json {
        return {name: "user"};
    }
}
```

### The "server" response header should not disclose a product version

| Property              | Description                                                                                       |
|-----------------------|---------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:17                                                                                 |
| **Rule Kind**         | Vulnerability                                                                                     |
| **Severity**          | Low                                                                                               |
| **CWE**               | [CWE-200](https://cwe.mitre.org/data/definitions/200.html)                                        |
| **OWASP Top 10:2025** | [A02 Security Misconfiguration](https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/) |

The server response header discloses a product version.

A `server` header that carries a version number tells an attacker exactly which release to look up known vulnerabilities for.

**How to fix:** Use a value without a version.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

listener http:Listener versionedListener = new (9090, server = "ballerina/2201.13.5"); // Noncompliant
```

#### Compliant Code Example

Configure a `server` value that carries no version.

```ballerina
import ballerina/http;

listener http:Listener namedListener = new (9090, server = "gateway");
```

### Authenticated responses should not be served from a cache without revalidation

| Property              | Description                                                                               |
|-----------------------|-------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/http:18                                                                         |
| **Rule Kind**         | Vulnerability                                                                             |
| **Severity**          | Low                                                                                       |
| **CWE**               | [CWE-524](https://cwe.mitre.org/data/definitions/524.html)                                |
| **OWASP Top 10:2025** | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/) |

A cached response that requires authentication may be served stale without revalidation.

`mustRevalidate: false` lets a cache keep serving a stored authenticated response after its `maxAge` has expired, for example while the origin is unreachable or when a client accepts stale content, so a caller whose access was revoked may still receive it.

**How to fix:** Keep `mustRevalidate` enabled, or disable caching with `noStore` or `noCache`.

#### Noncompliant Code Example

```ballerina
import ballerina/http;

listener http:Listener securedListener = new (9443, secureSocket = {
    key: {certFile: "/path/to/public.crt", keyFile: "/path/to/private.key"}
});

@http:ServiceConfig {
    auth: [{fileUserStoreConfig: {}, scopes: ["admin"]}]
}
service /secured on securedListener {
    resource function get profile() returns @http:Cache {isPrivate: true, mustRevalidate: false} json { // Noncompliant
        return {name: "user"};
    }
}
```

#### Compliant Code Example

Leave revalidation at its default, or set it explicitly where the intent should be visible in the code, and keep `maxAge` short for responses whose access can be revoked.

```ballerina
import ballerina/http;

listener http:Listener securedListener = new (9443, secureSocket = {
    key: {certFile: "/path/to/public.crt", keyFile: "/path/to/private.key"}
});

@http:ServiceConfig {
    auth: [{fileUserStoreConfig: {}, scopes: ["admin"]}]
}
service /secured on securedListener {
    resource function get profile() returns @http:Cache {isPrivate: true} json {
        return {name: "user"};
    }
}
```

### I/O function calls should not be vulnerable to path injection attacks

| Property              | Description                                                                               |
|-----------------------|-------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/io:1                                                                            |
| **Rule Kind**         | Vulnerability                                                                             |
| **Severity**          | High                                                                                      |
| **CWE**               | [CWE-22](https://cwe.mitre.org/data/definitions/22.html)                                  |
| **OWASP Top 10:2025** | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/) |

A path passed to an I/O operation is built by concatenation and may include untrusted input.

When user input is used in a path passed to an I/O read or write, an attacker can supply traversal sequences such as `../` to reach files outside the intended location.

**How to fix:** Map the user input to a fixed set of files instead of building a path from it.

#### Noncompliant Code Example

```ballerina
import ballerina/http;
import ballerina/io;

service /fileService on new http:Listener(8080) {
    resource function get file(string fileName) returns string|error {
        // User input is directly concatenated into the file path
        string filePath = "./resources/" + fileName;

        // Reading file without validating the path
        string content = check io:fileReadString(filePath); // Noncompliant
        return content;
    }
}
```

#### Compliant Code Example

Map the user input to a fixed set of files instead of building a path from it.

```ballerina
import ballerina/http;
import ballerina/io;

// Files that can be served, keyed by the name a client asks for
final readonly & map<string> servedFiles = {
    "terms": "./resources/terms.txt",
    "privacy": "./resources/privacy.txt"
};

service /fileService on new http:Listener(8080) {
    resource function get file(string fileName) returns string|http:NotFound|error {
        string? filePath = servedFiles[fileName];
        if filePath is () {
            return http:NOT_FOUND;
        }
        return io:fileReadString(filePath);
    }
}
```

### Configurable variables should not be printed to the console

| Property              | Description                                                                                                                 |
|-----------------------|-----------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/io:2                                                                                                              |
| **Rule Kind**         | Vulnerability                                                                                                               |
| **Severity**          | High                                                                                                                        |
| **CWE**               | [CWE-532](https://cwe.mitre.org/data/definitions/532.html), [CWE-200](https://cwe.mitre.org/data/definitions/200.html)      |
| **OWASP Top 10:2025** | [A09 Security Logging and Alerting Failures](https://owasp.org/Top10/2025/A09_2025-Security_Logging_and_Alerting_Failures/) |

A configurable variable is printed to standard output.

Configurable variables carry the values supplied at deployment, including credentials and connection secrets. Standard output is collected by the container runtime and forwarded to log aggregators, so a printed value ends up in a durable store that many more people can read.

**How to fix:** Print a value that identifies the configuration instead of the configuration itself, or mask the sensitive parts.

#### Noncompliant Code Example

```ballerina
import ballerina/io;

configurable string dbPassword = ?;

public function connect() {
    io:println(dbPassword); // Noncompliant
    io:println(string `Connecting with ${dbPassword}`); // Noncompliant
}
```

#### Compliant Code Example

Print a value that identifies the configuration rather than the configuration itself, or omit the statement.

```ballerina
import ballerina/io;

configurable string dbPassword = ?;

public function connect() {
    io:println("Connecting to the configured database");
}
```

### Configurable variables that may hold secrets should not be logged

| Property              | Description                                                                                                                 |
|-----------------------|-----------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/log:1                                                                                                             |
| **Rule Kind**         | Vulnerability                                                                                                               |
| **Severity**          | Medium                                                                                                                      |
| **CWE**               | [CWE-532](https://cwe.mitre.org/data/definitions/532.html)                                                                  |
| **OWASP Top 10:2025** | [A09 Security Logging and Alerting Failures](https://owasp.org/Top10/2025/A09_2025-Security_Logging_and_Alerting_Failures/) |

A configurable value that may hold a secret is written to the log.

Writing a configurable value that may hold a password, token or key to the log copies that secret into log files and any downstream aggregation system, where it is retained and readable by anyone with log access.

**How to fix:** Remove the configurable variable from the log statement, or redact it before logging.

#### Noncompliant Code Example

```ballerina
import ballerina/log;

configurable string password = ?;
configurable string user = ?;

public function main() {
    log:printInfo(password); // Noncompliant
    log:printError(string `Error: ${password}`); // Noncompliant
    log:printWarn(`Error: ${password}`); // Noncompliant
    log:printError("Error " + password); // Noncompliant
    log:printWarn("Warning", password = password); // Noncompliant
    log:printError("Error", password = password, user = user); // Noncompliant
}
```

#### Compliant Code Example

Log a value that identifies the task instead of a configurable variable.

```ballerina
import ballerina/log;

int id = 12345;

public function main() {
    log:printInfo("task executed successfully.", id = id);
}
```

### Log files should not be written to world-writable directories

| Property              | Description                                                                               |
|-----------------------|-------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/log:2                                                                           |
| **Rule Kind**         | Vulnerability                                                                             |
| **Severity**          | Medium                                                                                    |
| **CWE**               | [CWE-379](https://cwe.mitre.org/data/definitions/379.html)                                |
| **OWASP Top 10:2025** | [A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/) |

A log file is written to a directory that any local user can write to.

A world-writable directory, such as `/tmp`, is readable by every local account and lets another user create the log file first, so the service ends up appending to a file it does not own. That other user can then read the log as it is written or replace it outright.

**How to fix:** Write the log file under a directory that the service owns.

#### Noncompliant Code Example

```ballerina
import ballerina/log;

public function configureLogging() returns error? {
    check log:setOutputFile("/tmp/application.log"); // Noncompliant

    log:Logger _ = check log:fromConfig({
        destinations: [{'type: log:FILE, path: "/var/tmp/service.log"}] // Noncompliant
    });
}
```

#### Compliant Code Example

Write the log file under a directory that the service owns.

```ballerina
import ballerina/log;

public function configureLogging() returns error? {
    log:Logger _ = check log:fromConfig({
        destinations: [{'type: log:FILE, path: "./logs/service.log"}]
    });
}
```

### System command arguments should not be built from unvalidated user input

| Property              | Description                                                                                                        |
|-----------------------|--------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/os:1                                                                                                     |
| **Rule Kind**         | Vulnerability                                                                                                      |
| **Severity**          | Blocker                                                                                                            |
| **CWE**               | [CWE-78](https://cwe.mitre.org/data/definitions/78.html), [CWE-88](https://cwe.mitre.org/data/definitions/88.html) |
| **OWASP Top 10:2025** | [A05 Injection](https://owasp.org/Top10/2025/A05_2025-Injection/)                                                  |

A system command argument is built from user input without sanitization.

When user-controlled input is used to build the arguments of a system command, an attacker can inject additional arguments or shell metacharacters and run commands of their choosing with the privileges of the service.

**How to fix:** Validate the input against an allow-list before passing it to the command.

#### Noncompliant Code Example

```ballerina
import ballerina/os;

public function search(string pattern) returns os:Process|error {
    return os:exec({value: "/usr/bin/grep", arguments: [pattern, "/var/data/report.txt"]}); // Noncompliant
}
```

#### Compliant Code Example

Validate the input against an allow-list before passing it to the command.

```ballerina
import ballerina/os;

final readonly & string[] allowedPatterns = ["error", "warning"];

public function search(string pattern) returns os:Process|error {
    if allowedPatterns.indexOf(pattern) is () {
        return error("unsupported pattern");
    }
    return os:exec({value: "/usr/bin/grep", arguments: [pattern, "/var/data/report.txt"]});
}
```

### Environment variables should not be set from unvalidated user input

| Property              | Description                                                                                                                                                                      |
|-----------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/os:2                                                                                                                                                                   |
| **Rule Kind**         | Vulnerability                                                                                                                                                                    |
| **Severity**          | Medium                                                                                                                                                                           |
| **CWE**               | [CWE-454](https://cwe.mitre.org/data/definitions/454.html), [CWE-15](https://cwe.mitre.org/data/definitions/15.html)                                                             |
| **OWASP Top 10:2025** | [A02 Security Misconfiguration](https://owasp.org/Top10/2025/A02_2025-Security_Misconfiguration/), [A06 Insecure Design](https://owasp.org/Top10/2025/A06_2025-Insecure_Design/) |

An environment variable value is built from user input without sanitization.

Setting an environment variable from user-controlled input lets an attacker influence the behaviour of the current process and any child process it starts, including variables that change library loading or interpreter behaviour.

**How to fix:** Validate the input against an allow-list before setting it.

#### Noncompliant Code Example

```ballerina
import ballerina/os;

public function configure(string userInput) returns os:Error? {
    check os:setEnv("APP_MODE", userInput); // Noncompliant
}
```

#### Compliant Code Example

Set environment variables from values the program controls. Where a caller must influence one, validate the value against the set the program expects.

```ballerina
import ballerina/os;

public function configure(string userInput) returns error? {
    if !["production", "staging"].some(mode => mode == userInput) {
        return error("unknown mode");
    }
    check os:setEnv("APP_MODE", userInput);
}
```

### Commands should not be run through a shell interpreter

| Property              | Description                                                       |
|-----------------------|-------------------------------------------------------------------|
| **Rule ID**           | ballerina/os:3                                                    |
| **Rule Kind**         | Vulnerability                                                     |
| **Severity**          | High                                                              |
| **CWE**               | [CWE-78](https://cwe.mitre.org/data/definitions/78.html)          |
| **OWASP Top 10:2025** | [A05 Injection](https://owasp.org/Top10/2025/A05_2025-Injection/) |

A command is executed through a shell interpreter using a command string.

Running a shell with a command string, through `-c`, `/c`, or the PowerShell equivalents, causes every argument to be re-parsed as shell syntax, so metacharacters such as `;`, `|` or `$()` are interpreted again and any value reaching the command string can run arbitrary commands with the privileges of the service.

**How to fix:** Run the executable directly, and pass its arguments as separate list elements.

#### Noncompliant Code Example

```ballerina
import ballerina/os;

public function listFiles() returns os:Process|error {
    return check os:exec({value: "/bin/sh", arguments: ["-c", "ls /var/data"]}); // Noncompliant
}
```

#### Compliant Code Example

Run the executable directly and pass its arguments as separate list elements.

```ballerina
import ballerina/os;

public function listFiles() returns os:Process|error {
    return check os:exec({value: "/bin/ls", arguments: ["/var/data"]});
}
```

### Executables should not be resolved through the "PATH" environment variable

| Property              | Description                                                       |
|-----------------------|-------------------------------------------------------------------|
| **Rule ID**           | ballerina/os:4                                                    |
| **Rule Kind**         | Vulnerability                                                     |
| **Severity**          | High                                                              |
| **CWE**               | [CWE-426](https://cwe.mitre.org/data/definitions/426.html)        |
| **OWASP Top 10:2025** | [A05 Injection](https://owasp.org/Top10/2025/A05_2025-Injection/) |

An executable is invoked by name and resolved through the `PATH` environment variable.

A bare executable name is resolved through `PATH` at run time, so the program that actually executes depends on the environment the service happens to start in. Anyone able to place a file earlier in `PATH`, or to set `PATH` itself, chooses the program that runs, with the full privileges of the service.

**How to fix:** Name the executable by an absolute path, or by a path relative to a directory the service controls.

#### Noncompliant Code Example

```ballerina
import ballerina/os;

public function status() returns os:Process|error {
    return check os:exec({value: "git", arguments: ["status"]}); // Noncompliant
}
```

#### Compliant Code Example

Name the executable by an absolute path, or by a path relative to a directory the service controls.

```ballerina
import ballerina/os;

public function status() returns os:Process|error {
    return check os:exec({value: "/usr/bin/git", arguments: ["status"]});
}
```

### JSON Web Tokens should not be signed or verified with weak algorithms

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/jwt:1                                                                                                        |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | High                                                                                                                   |
| **CWE**               | [CWE-327](https://cwe.mitre.org/data/definitions/327.html), [CWE-347](https://cwe.mitre.org/data/definitions/347.html) |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                            |

A JSON Web Token is signed or verified with a weak or unsuitable algorithm.

Signing or verifying a JSON Web Token with a weak algorithm, or accepting one that declares `none`, allows an attacker to forge tokens and impersonate any user.

**How to fix:** Sign the token with a strong signature algorithm, such as `RS256`.

#### Noncompliant Code Example

```ballerina
import ballerina/jwt;

jwt:IssuerConfig issuerConfig = {
    issuer: "ballerina",
    expTime: 3600,
    signatureConfig: {
        algorithm: jwt:NONE // Noncompliant
    }
};

string token = check jwt:issue(issuerConfig);
```

#### Compliant Code Example

Use a strong signing algorithm such as `RS256`, which signs with RSA and an SHA-256 hash.

```ballerina
import ballerina/jwt;

jwt:IssuerConfig issuerConfig = {
    issuer: "ballerina",
    expTime: 3600,
    signatureConfig: {
        algorithm: jwt:RS256,
        config: {
            keyFile: "private.key"
        }
    }
};

string token = check jwt:issue(issuerConfig);
```

### JSON Web Tokens should not be validated without a signature configuration

| Property              | Description                                                                                   |
|-----------------------|-----------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/jwt:2                                                                               |
| **Rule Kind**         | Vulnerability                                                                                 |
| **Severity**          | High                                                                                          |
| **CWE**               | [CWE-347](https://cwe.mitre.org/data/definitions/347.html)                                    |
| **OWASP Top 10:2025** | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/) |

A JSON Web Token is validated without a signature configuration, so its signature is never verified.

Validating a JSON Web Token without a signature configuration means the token's signature is never cryptographically verified, so an attacker can submit a forged or tampered token with arbitrary claims and have it accepted as valid.

**How to fix:** Provide a signature configuration, such as a certificate, a JWKS endpoint or a trusted public key.

#### Noncompliant Code Example

```ballerina
import ballerina/jwt;

jwt:Payload payload = check jwt:validate(token, { // Noncompliant: no signature configuration
    issuer: "example-issuer",
    audience: "ballerina"
});
```

#### Compliant Code Example

Configure the signature check with the trusted certificate, a JWKS endpoint, or a trust store.

```ballerina
import ballerina/jwt;

jwt:Payload payload = check jwt:validate(token, {
    issuer: "example-issuer",
    audience: "ballerina",
    signatureConfig: {
        certFile: "/path/to/public.crt"
    }
});
```

### JSON Web Tokens should be validated against the expected issuer and audience

| Property              | Description                                                                                   |
|-----------------------|-----------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/jwt:3                                                                               |
| **Rule Kind**         | Vulnerability                                                                                 |
| **Severity**          | Medium                                                                                        |
| **CWE**               | [CWE-287](https://cwe.mitre.org/data/definitions/287.html)                                    |
| **OWASP Top 10:2025** | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/) |

A JSON Web Token is validated without checking that the issuer and the audience match what the service expects.

Validating a JSON Web Token without checking its issuer and audience allows a token that was issued by a different issuer, or intended for a different service, to be accepted here. This can let a token obtained from one service be replayed against another.

**How to fix:** Validate the issuer and the audience against the values the service expects.

#### Noncompliant Code Example

```ballerina
import ballerina/jwt;

jwt:Payload payload = check jwt:validate(token, { // Noncompliant: issuer and audience are not checked
    signatureConfig: {
        certFile: "/path/to/public.crt"
    }
});
```

#### Compliant Code Example

Pin both the expected issuer and the audience the service is registered as.

```ballerina
import ballerina/jwt;

jwt:Payload payload = check jwt:validate(token, {
    issuer: "example-issuer",
    audience: "ballerina",
    signatureConfig: {
        certFile: "/path/to/public.crt"
    }
});
```

### JSON Web Tokens should not be issued with a long expiry time

| Property              | Description                                                                                   |
|-----------------------|-----------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/jwt:4                                                                               |
| **Rule Kind**         | Vulnerability                                                                                 |
| **Severity**          | Medium                                                                                        |
| **CWE**               | [CWE-613](https://cwe.mitre.org/data/definitions/613.html)                                    |
| **OWASP Top 10:2025** | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/) |

A JSON Web Token is issued with an expiry time that is longer than necessary.

A JSON Web Token cannot be revoked once issued, so its expiry time is the window during which a leaked or stolen token remains usable. Issuing tokens with a long expiry time widens that window unnecessarily.

**How to fix:** Keep the expiry time as short as the use case allows, and rely on a refresh mechanism for longer sessions.

#### Noncompliant Code Example

```ballerina
import ballerina/jwt;

string token = check jwt:issue({
    issuer: "example-issuer",
    audience: "ballerina",
    expTime: 604800, // Noncompliant
    signatureConfig: {
        algorithm: jwt:RS256,
        config: {keyFile: "/path/to/private.key"}
    }
});
```

#### Compliant Code Example

Issue short-lived tokens and let clients obtain a new one when it expires.

```ballerina
import ballerina/jwt;

string token = check jwt:issue({
    issuer: "example-issuer",
    audience: "ballerina",
    expTime: 300,
    signatureConfig: {
        algorithm: jwt:RS256,
        config: {keyFile: "/path/to/private.key"}
    }
});
```

### JSON Web Tokens should not be validated with a large clock skew

| Property              | Description                                                                                   |
|-----------------------|-----------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/jwt:5                                                                               |
| **Rule Kind**         | Vulnerability                                                                                 |
| **Severity**          | Medium                                                                                        |
| **CWE**               | [CWE-613](https://cwe.mitre.org/data/definitions/613.html)                                    |
| **OWASP Top 10:2025** | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/) |

A JSON Web Token is validated with a clock skew allowance that is larger than necessary.

Clock skew is applied to both ends of the expiry check, so a large clock skew allowance silently extends the effective lifetime of every token that is validated, including tokens that should already have expired.

**How to fix:** Keep the clock skew allowance only large enough to cover the clock drift between systems.

#### Noncompliant Code Example

```ballerina
import ballerina/jwt;

jwt:Payload payload = check jwt:validate(token, {
    issuer: "example-issuer",
    audience: "ballerina",
    clockSkew: 3600, // Noncompliant
    signatureConfig: {certFile: "/path/to/public.crt"}
});
```

#### Compliant Code Example

Keep the skew to what clock drift actually requires, and synchronise clocks rather than widening the window.

```ballerina
import ballerina/jwt;

jwt:Payload payload = check jwt:validate(token, {
    issuer: "example-issuer",
    audience: "ballerina",
    clockSkew: 60,
    signatureConfig: {certFile: "/path/to/public.crt"}
});
```

### TLS validation should not be disabled on the JWKS endpoint client

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/jwt:6                                                                                                        |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | High                                                                                                                   |
| **CWE**               | [CWE-295](https://cwe.mitre.org/data/definitions/295.html), [CWE-296](https://cwe.mitre.org/data/definitions/296.html) |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                            |

TLS certificate validation is disabled on the client used to fetch signing keys from a JWKS endpoint.

Disabling TLS certificate validation on the client used to fetch signing keys from a JWKS endpoint allows an attacker in a position to intercept the connection to serve their own signing keys, defeating signature verification entirely and allowing forged tokens to be accepted.

**How to fix:** Keep certificate validation enabled on the JWKS endpoint client.

#### Noncompliant Code Example

```ballerina
import ballerina/jwt;

jwt:Payload payload = check jwt:validate(token, {
    issuer: "example-issuer",
    audience: "ballerina",
    signatureConfig: {
        jwksConfig: {
            url: "https://idp.example.com/jwks",
            clientConfig: {
                secureSocket: {disable: true} // Noncompliant
            }
        }
    }
});
```

#### Compliant Code Example

Leave TLS validation enabled and supply the certificate the keys endpoint presents.

```ballerina
import ballerina/jwt;

jwt:Payload payload = check jwt:validate(token, {
    issuer: "example-issuer",
    audience: "ballerina",
    signatureConfig: {
        jwksConfig: {
            url: "https://idp.example.com/jwks",
            clientConfig: {
                secureSocket: {cert: "/path/to/public.crt"}
            }
        }
    }
});
```

### JSON Web Tokens should not be decoded without being verified

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/jwt:7                                                                                                        |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | Low                                                                                                                    |
| **CWE**               | [CWE-347](https://cwe.mitre.org/data/definitions/347.html), [CWE-345](https://cwe.mitre.org/data/definitions/345.html) |
| **OWASP Top 10:2025** | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                          |

A JSON Web Token is decoded without verifying its signature, issuer, audience, or expiry.

Decoding a JSON Web Token without verifying it reads its header and payload without checking the signature, issuer, audience, or expiry, so any decision made from the decoded content is a decision made on attacker-supplied data. Reading a token's header to select a verification key, for example by its `kid`, before validating is legitimate, but the decoded payload should not be trusted until the token has been validated.

**How to fix:** Validate the token before trusting its decoded payload.

#### Noncompliant Code Example

```ballerina
import ballerina/jwt;

[jwt:Header, jwt:Payload] [_, payload] = check jwt:decode(token); // Noncompliant
```

#### Compliant Code Example

Validate the token and read the claims from the validated payload.

```ballerina
import ballerina/jwt;

jwt:Payload payload = check jwt:validate(token, {
    issuer: "example-issuer",
    audience: "ballerina",
    signatureConfig: {certFile: "/path/to/public.crt"}
});
```

### Mail server host names should be verified on TLS connections

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/email:1                                                                                                      |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | High                                                                                                                   |
| **CWE**               | [CWE-297](https://cwe.mitre.org/data/definitions/297.html), [CWE-295](https://cwe.mitre.org/data/definitions/295.html) |
| **OWASP Top 10:2025** | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                          |

An email client connects over TLS without verifying the server hostname.

With hostname verification disabled the client accepts a certificate issued for any host, so an attacker positioned on the network can present their own valid certificate and read or alter the connection.

**How to fix:** Leave hostname verification enabled.

#### Noncompliant Code Example

```ballerina
import ballerina/email;

public function main() returns error? {
    email:PopClient _ = check new ("pop.example.com", "user@example.com", "pass123", clientConfig = {
        port: 995,
        secureSocket: {
            cert: "path/to/certfile.crt",
            protocol: {
                name: email:TLS,
                versions: ["TLSv1.2", "TLSv1.1"]
            },
            ciphers: ["TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA"],
            verifyHostName: false // Noncompliant
        }
    });
}
```

#### Compliant Code Example

Enable hostname verification to ensure the server's certificate matches the hostname.

```ballerina
import ballerina/email;

public function main() returns error? {
    email:PopClient _ = check new ("pop.example.com", "user@example.com", "pass123", clientConfig = {
        port: 995,
        secureSocket: {
            cert: "path/to/certfile.crt",
            protocol: {
                name: email:TLS,
                versions: ["TLSv1.2"]
            },
            ciphers: ["TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA"],
            verifyHostName: true
        }
    });
}
```

### Mail server connections should not be made without TLS

| Property              | Description                                                                                 |
|-----------------------|---------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/email:2                                                                           |
| **Rule Kind**         | Vulnerability                                                                               |
| **Severity**          | High                                                                                        |
| **CWE**               | [CWE-319](https://cwe.mitre.org/data/definitions/319.html)                                  |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/) |

An email client is configured to never negotiate TLS.

Setting the client's security mode to never negotiate TLS keeps the connection in plaintext for its entire lifetime, so the mailbox credentials and every message sent over it are exposed to anyone positioned on the network path.

**How to fix:** Configure the client to require TLS, with `email:SSL` or `email:START_TLS_ALWAYS`.

#### Noncompliant Code Example

```ballerina
import ballerina/email;

email:SmtpClient smtpClient = check new ("smtp.example.com", "sender@example.com", "password", clientConfig = {
    port: 25,
    security: email:START_TLS_NEVER // Noncompliant
});
```

#### Compliant Code Example

Use `SSL`, which encrypts the connection from the start.

```ballerina
import ballerina/email;

email:SmtpClient smtpClient = check new ("smtp.example.com", "sender@example.com", "password", clientConfig = {
    port: 465,
    security: email:SSL
});
```

### Email clients should not fall back to plaintext when TLS is unavailable

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/email:3                                                                                                      |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | Medium                                                                                                                 |
| **CWE**               | [CWE-757](https://cwe.mitre.org/data/definitions/757.html), [CWE-319](https://cwe.mitre.org/data/definitions/319.html) |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                            |

An email client falls back to plaintext whenever the mail server does not advertise STARTTLS.

Opportunistic TLS upgrades the connection only when the server advertises STARTTLS and continues in plaintext otherwise, so whether the credentials are encrypted is decided by the server's greeting. An attacker positioned on the network can strip that advertisement to force the client into plaintext with nothing to indicate a downgrade occurred.

**How to fix:** Require TLS with `email:SSL` or `email:START_TLS_ALWAYS` instead of negotiating it opportunistically.

#### Noncompliant Code Example

```ballerina
import ballerina/email;

email:ImapClient imapClient = check new ("imap.example.com", "reader@example.com", "password", clientConfig = {
    port: 143,
    security: email:START_TLS_AUTO // Noncompliant
});
```

#### Compliant Code Example

Use `SSL`, which encrypts the connection from the start, so the server cannot downgrade it.

```ballerina
import ballerina/email;

email:ImapClient imapClient = check new ("imap.example.com", "reader@example.com", "password", clientConfig = {
    port: 993,
    security: email:SSL
});
```

### Weak TLS protocol versions should not be allowed

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerina/email:4                                                                                                      |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | Medium                                                                                                                 |
| **CWE**               | [CWE-327](https://cwe.mitre.org/data/definitions/327.html), [CWE-326](https://cwe.mitre.org/data/definitions/326.html) |
| **OWASP Top 10:2025** | [A04 Cryptographic Failures](https://owasp.org/Top10/2025/A04_2025-Cryptographic_Failures/)                            |

An email client names a withdrawn or broken TLS or SSL protocol version as an allowed protocol.

TLS 1.0 and TLS 1.1 rely on MD5 and SHA-1 in the handshake and lack modern cipher suites, leaving them open to downgrade and padding-oracle attacks, and SSL 3.0 is broken outright. Naming any of them pins the connection to a protocol version a current server should refuse.

**How to fix:** Allow only TLS 1.2 or later.

#### Noncompliant Code Example

```ballerina
import ballerina/email;

email:SmtpClient smtpClient = check new ("smtp.example.com", "sender@example.com", "password", clientConfig = {
    secureSocket: {
        cert: "/path/to/public.crt",
        protocol: {
            name: email:TLS,
            versions: ["TLSv1.2", "TLSv1.1"] // Noncompliant
        }
    }
});
```

#### Compliant Code Example

Name only TLS 1.2 and TLS 1.3.

```ballerina
import ballerina/email;

email:SmtpClient smtpClient = check new ("smtp.example.com", "sender@example.com", "password", clientConfig = {
    secureSocket: {
        cert: "/path/to/public.crt",
        protocol: {
            name: email:TLS,
            versions: ["TLSv1.2", "TLSv1.3"]
        }
    }
});
```

### A secure password should be used when connecting to a database

| Property              | Description                                                                                                            |
|-----------------------|------------------------------------------------------------------------------------------------------------------------|
| **Rule ID**           | ballerinax/mysql:1                                                                                                     |
| **Rule Kind**         | Vulnerability                                                                                                          |
| **Severity**          | Medium                                                                                                                 |
| **CWE**               | [CWE-258](https://cwe.mitre.org/data/definitions/258.html), [CWE-521](https://cwe.mitre.org/data/definitions/521.html) |
| **OWASP Top 10:2025** | [A07 Authentication Failures](https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/)                          |

A MySQL client is created with an empty password.

A database account without a password lets anyone who can reach the database server connect with the privileges of that account, so the data and every operation the account allows are open to them.

**How to fix:** Use a strong password, read from a configurable variable without a default value.

#### Noncompliant Code Example

```ballerina
import ballerinax/mysql;

final mysql:Client dbClient = check new ("localhost", "root", "", "orders", 3306); // Noncompliant
```

#### Compliant Code Example

Read the password from a configurable variable without a default value.

```ballerina
import ballerinax/mysql;

configurable string dbPassword = ?;

final mysql:Client dbClient = check new ("localhost", "root", dbPassword, "orders", 3306);
```
