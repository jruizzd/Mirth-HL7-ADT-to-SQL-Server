# HL7 to Microsoft SQL Server using Mirth Connect

## Project overview

This practice project receives HL7 messages through a Mirth Connect TCP Listener, validates patient information in a Source Transformer, and uses a Database Writer destination to store patient data in Microsoft SQL Server.

## Message flow

1. An HL7 sender connects to the TCP Listener and sends an HL7 message.
2. Source Filter (`return true;`) allows every message reaching the filter to continue. It does **not** validate the message.
3. Source Transformer checks MSH/PID segments, extracts patient fields, validates them, and saves values in the Channel Map.
4. Destination Transformer reads the Channel Map and checks the values again.
5. Database Writer uses its configured database connection and SQL statement to insert data into SQL Server. **The destination transformer itself does not insert records.**

## HL7 fields

| Field   | Meaning                   | Channel Map key       |
| ------- | ------------------------- | --------------------- |
| PID.3.1 | Patient identifier        | `patientId`           |
| PID.5.1 | Last name                 | part of `patientName` |
| PID.5.2 | First name                | part of `patientName` |
| PID.7.1 | Date of birth, `yyyyMMdd` | `dob`                 |
| PID.8.1 | Administrative sex value  | `sex`                 |

## Source Transformer explained

- Initializes `isValid=false` and `ValidationStatus=INVALID` so success is not assumed.
- Requires both MSH and PID segments, throwing a descriptive error when missing.
- Extracts and trims the five patient fields.
- Checks that required values are present and DOB matches eight digits.
- Uses Java `SimpleDateFormat('yyyyMMdd')` with `setLenient(false)` to reject impossible calendar dates.
- Stores the extracted values in the Channel Map, which shares data between steps/connectors in the channel.
- Marks `isValid=true` and `ValidationStatus=VALID` only after all checks pass, then logs success.

## Destination Transformer explained

- Retrieves patient values and `isValid` from the Channel Map.
- Checks that the source marked the message valid and the required values remain present.
- Throws destination errors if a check fails; otherwise logs `Destination validation successful`.
- Does not itself write SQL. The Database Writer connector must have a valid connection and insert statement.

## Connector settings to demonstrate

**Source: TCP Listener**: listens on the configured port for incoming HL7 messages. Show the listener port and message processing status. Do not reveal credentials or private patient information.

**Destination: Database Writer**: connects to SQL Server. Explain:

- **Driver**: JDBC driver class used by Mirth to communicate with SQL Server.
- **URL**: JDBC connection string containing server, port, and database.
- **Username**: SQL login with appropriate permissions.
- **Password**: secret for that login; never display it in a recording or repository.
- **SQL statement / parameter mapping**: controls which Channel Map values are inserted into which database columns.

## Tests and expected results

1. Send a valid **synthetic** HL7 ADT message: source validation succeeds, destination validation succeeds, Database Writer processes the message, and a SQL SELECT shows the inserted row.
2. Send a message with missing PID.3: source transformer throws `HL7 ERROR: Missing Patient ID (PID.3)`; it should not be inserted.
3. Send a message with DOB `20250230`: source transformer throws `HL7 ERROR: Invalid DOB Date (PID.7)`; it should not be inserted.
4. Verify destination status and SQL table, rather than treating a source success log as proof of database insertion.

## Notes / limitations

- The supplied DOB validation checks format and calendar validity, but does not enforce age or future-date rules.
- The supplied sex validation checks presence, not an allowed-value list.
- SQL insertion behavior depends on the Database Writer settings and query, which are not included here.
- Avoid committing real patient data, database passwords, or connection secrets.

## Project files

- `HL7 to SQL with filter and validation.xml`: Exported Mirth Connect channel configuration.
- `Transformers/source_filter.js`: Source Filter logic.
- `Transformers/source_transformer.js`: HL7 validation, extraction, and channel mapping.
- `Transformers/destination_transformer.js`: Destination-side processing.

### Watch My Project Demonstration

[▶ Watch My Mirth-to-SQL Server Demonstration]
https://1drv.ms/v/c/adcb5bf932fde79e/IQAn-GAMEeN-T5NdidirIhepAU_d3tSHjbNznoRLCINSDFI?e=hJrweJ
