const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function checkAndSeedDatabase() {
  let connection;
  
  try {
    console.log('🔌 Connecting to MySQL database...');
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'citycare',
    });
    
    console.log('✅ Connected successfully!\n');
    
    // Check if database has data
    const [doctorCount] = await connection.execute('SELECT COUNT(*) as count FROM Doctors');
    const count = doctorCount[0].count;
    
    console.log(`📊 Current doctor count: ${count}\n`);
    
    if (count === 0) {
      console.log('⚠️  No doctors found in database. Loading seed data...\n');
      
      // Read and execute seed.sql
      const seedPath = path.join(__dirname, 'database', 'seed.sql');
      if (!fs.existsSync(seedPath)) {
        console.error('❌ Seed file not found at:', seedPath);
        process.exit(1);
      }
      
      const seedSql = fs.readFileSync(seedPath, 'utf8');
      
      // Split by semicolons and execute each statement
      const statements = seedSql
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.startsWith('--'));
      
      console.log(`📝 Executing ${statements.length} SQL statements...\n`);
      
      for (let i = 0; i < statements.length; i++) {
        const stmt = statements[i];
        if (stmt.trim() && !stmt.startsWith('--')) {
          try {
            await connection.execute(stmt);
            if (i % 10 === 0) {
              console.log(`   Executed statement ${i + 1}/${statements.length}`);
            }
          } catch (error) {
            console.error(`❌ Error executing statement ${i + 1}:`, error.message);
            console.error('   Statement:', stmt.substring(0, 200) + '...');
          }
        }
      }
      
      console.log('\n✅ Seed data loaded successfully!\n');
      
      // Verify doctors were added
      const [newCount] = await connection.execute('SELECT COUNT(*) as count FROM Doctors WHERE is_profile_completed = TRUE');
      console.log(` Total completed doctors in database: ${newCount[0].count}\n`);
      
      // Show sample doctors
      const [sampleDoctors] = await connection.execute(
        'SELECT first_name, last_name, specialty, avg_rating FROM Doctors WHERE is_profile_completed = TRUE LIMIT 5'
      );
      console.log('📋 Sample doctors:');
      sampleDoctors.forEach(doc => {
        console.log(`   - Dr. ${doc.first_name} ${doc.last_name} (${doc.specialty}) - Rating: ${doc.avg_rating}`);
      });
      
    } else {
      console.log('✅ Database already has doctors. No seeding needed.\n');
      
      // Show sample doctors
      const [sampleDoctors] = await connection.execute(
        'SELECT first_name, last_name, specialty, avg_rating FROM Doctors WHERE is_profile_completed = TRUE LIMIT 5'
      );
      console.log('📋 Sample doctors in database:');
      sampleDoctors.forEach(doc => {
        console.log(`   - Dr. ${doc.first_name} ${doc.last_name} (${doc.specialty}) - Rating: ${doc.avg_rating}`);
      });
    }
    
    console.log('\n✨ Database check complete!\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n💡 Tip: Check your .env.local file for correct DB credentials');
      console.error('   Expected: DB_HOST=localhost, DB_USER=root, DB_PASSWORD=akshita, DB_NAME=citycare\n');
    }
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Load environment variables manually
const envContent = fs.readFileSync('.env.local', 'utf8');
envContent.split('\n').forEach(line => {
  const [key, value] = line.split('=');
  if (key && value) {
    process.env[key.trim()] = value.trim();
  }
});

checkAndSeedDatabase();
