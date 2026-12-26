Mirth Connect to Microsoft SQL Server: Troubleshooting Notes

Project: HL7 ADT to SQL Server  
Tools: Mirth Connect, JavaScript, JDBC, Microsoft SQL Server, HL7 v2

These notes document two troubleshooting experiences from my project. They distinguish observed errors from implementation choices and explain what I learned.

1. Troubleshooting SQL Statement Mode vs. JavaScript Mode

Problem
I initially attempted to insert HL7 patient data using the Database Writer's SQL Statement mode. I had difficulty mapping values from the Mirth Channel Map into the SQL INSERT statement. I experimented with ? placeholders and Mirth variable substitutions and encountered database-writing errors.

Troubleshooting steps

1. Reviewed the destination Database Writer configuration and SQL INSERT syntax.
2. Checked how the Source Transformer stored values using channelMap.put(...).
3. Compared SQL parameters with values retrieved from the Channel Map.
4. Switched the Database Writer to JavaScript mode to control the JDBC connection and SQL execution in one script.
5. Logged the generated SQL and tested with HL7 ADT messages.

JavaScript approach used during troubleshooting
The following is a sanitized illustration of the original approach, not production-ready SQL:

javascript
var dbConn;
try {
dbConn = DatabaseConnectionFactory.createDatabaseConnection(
'net.sourceforge.jtds.jdbc.Driver',
'jdbc:jtds:sqlserver://localhost:1433/mirthdb',
'mirthuser',
'YOUR_PASSWORD'
);

    var sql = "INSERT INTO dbo.HL7_Patients " +
              "(PatientID, PatientName, DOB, Sex) VALUES ('" +
              channelMap.get('patientId') + "', '" +
              channelMap.get('patientName') + "', '" +
              channelMap.get('dob') + "', '" +
              channelMap.get('sex') + "')";
    logger.info(sql);
    dbConn.executeUpdate(sql);

} finally {
if (dbConn) dbConn.close();
}

Outcome
I moved the insertion logic into JavaScript mode and gained more visibility into the connection and SQL being executed. The earlier Database Writer failures and the switch in approach are documented; a successful message status alone should not be treated as proof of a database insert. Verify stored records with a SQL query.

What I learned

- SQL Statement mode and JavaScript mode offer different ways to perform database writes.
- The Channel Map passes extracted HL7 values to downstream steps.
- JDBC connections, SQL execution, and connection cleanup can be managed in JavaScript.
- Logging helps reveal the query being built, but logging sensitive patient data should be avoided in real systems.
- Production improvement: use parameterized SQL/prepared statements instead of concatenating HL7 values, to avoid SQL injection and quoting errors.

How I would verify
sql
SELECT TOP (20) PatientID, PatientName, DOB, Sex
FROM dbo.HL7_Patients;

Run this in SQL Server Management Studio against the same database used by the channel.

=================================================================

2. Troubleshooting ReferenceError: msg is not defined in the Database Writer

Problem
After configuring the Database Writer in JavaScript mode, I attempted to reference HL7 data directly with msg['PID'] inside the Database Writer script.

Actual error
text
Database Writer error
ReferenceError: "msg" is not defined

Root cause
The Database Writer's JavaScript script did not expose the msg variable in that context. My SQL-building code depended on a variable that was unavailable there.

Troubleshooting steps

1. Opened the failed message in Mirth's Dashboard and read the Destination 1 error details.
2. Located the line using msg['PID'] in the Database Writer.
3. Moved HL7 field extraction to the Source Transformer, where msg was available.
4. Stored extracted patient values in the Channel Map.
5. Changed the Database Writer to retrieve those values using channelMap.get(...).

Corrected separation of responsibilities
Source Transformer:
javascript
channelMap.put('patientId', msg['PID']['PID.3']['PID.3.1'].toString().trim());
channelMap.put('patientName',
msg['PID']['PID.5']['PID.5.1'].toString().trim() + ' ' +
msg['PID']['PID.5']['PID.5.2'].toString().trim());
channelMap.put('dob', msg['PID']['PID.7']['PID.7.1'].toString().trim());
channelMap.put('sex', msg['PID']['PID.8']['PID.8.1'].toString().trim());

Database Writer JavaScript:
javascript
var patientId = channelMap.get('patientId');
var patientName = channelMap.get('patientName');
var dob = channelMap.get('dob');
var sex = channelMap.get('sex');
// Pass these values to a parameterized SQL INSERT.

Outcome
I identified the variable-scope problem and changed the data flow to use the Channel Map rather than referencing msg directly in the Database Writer.

What I learned

- Variables available in one Mirth processing context may not be available in another.
- The Source Transformer should parse and validate HL7 data before the destination writes it.
- Channel Map values are a reliable way to share message-specific data between steps.
- Error logs can identify the failing connector, script, and line number.
