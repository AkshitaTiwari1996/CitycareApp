const fs = require('fs');
const imgPath = 'C:\\Users\\AKSHITA TIWARI\\.gemini\\antigravity\\brain\\3388bd39-d025-4083-a1da-28cd483c59a2\\citycare_er_diagram_1775409834382.png';
const reportPath = 'c:\\Users\\AKSHITA TIWARI\\OneDrive\\Desktop\\claude project\\New folder\\citycare\\CityCare_Project_Report.doc';

try {
    const imgData = fs.readFileSync(imgPath).toString('base64');
    let reportHtml = fs.readFileSync(reportPath, 'utf8');

    const erPlaceholder = '<h2>ii. ER Diagram Description</h2>';
    const erSection = `
<h2>ii. ER Diagram Description</h2>
<p>The following visual chart illustrates the entities and their logical relationships in the CityCare DBMS architecture.</p>
<div style="text-align: center; margin: 20px 0;">
  <img src="data:image/png;base64,${imgData}" style="max-width: 100%; border: 1px solid #ddd; padding: 10px; background-color: white;" alt="ER Diagram Chart">
</div>
<p>Detailed Relationship Mapping:</p>
<ul>
    <li><strong>Users (Encompassing Patients & Doctors)</strong>: Acts as the base authentication entity (1:1 with Patients and Doctors).</li>
    <li><strong>Clinics</strong>: Stores physical facility data, including geospatial <code>location</code> points.</li>
    <li><strong>Doctor_Clinics (M:N)</strong>: An associative mapping table resolving the many-to-many relationship between Doctors and Clinics.</li>
</ul>
    `;

    // Only replace the first occurrence (the header)
    const updated = reportHtml.replace(erPlaceholder, erSection);
    fs.writeFileSync(reportPath, updated);
    console.log('Successfully updated the report with the ER Diagram chart.');
} catch (err) {
    console.error('Error updating report:', err.message);
    process.exit(1);
}
