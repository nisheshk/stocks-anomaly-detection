"""
Script to inspect the actual neon_auth schema structure.
This will help us create accurate SQLAlchemy models.
"""

import asyncio
import asyncpg
from typing import List, Dict, Any

DATABASE_URL = "postgresql+asyncpg://neondb_owner:npg_qlcKkvx3MH2y@ep-raspy-cake-adlvxwah-pooler.c-2.us-east-1.aws.neon.tech/neondb?ssl=require"

async def inspect_neon_auth_schema():
    """Inspect the neon_auth schema to understand table structures."""
    
    # Convert asyncpg URL (remove +asyncpg for direct asyncpg connection)
    asyncpg_url = DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://").replace("?ssl=require", "")
    
    try:
        conn = await asyncpg.connect(asyncpg_url, ssl="require")
        
        print("=== NEON AUTH SCHEMA INSPECTION ===\n")
        
        # 1. Get all tables in neon_auth schema
        tables_query = """
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'neon_auth'
        ORDER BY table_name;
        """
        
        tables = await conn.fetch(tables_query)
        print("📋 TABLES IN neon_auth SCHEMA:")
        for table in tables:
            print(f"   - {table['table_name']}")
        print()
        
        # 2. For each table, get column information
        for table in tables:
            table_name = table['table_name']
            print(f"🗂️  TABLE: {table_name}")
            print("   " + "="*50)
            
            columns_query = """
            SELECT 
                column_name,
                data_type,
                is_nullable,
                column_default,
                character_maximum_length,
                numeric_precision,
                numeric_scale
            FROM information_schema.columns 
            WHERE table_schema = 'neon_auth' 
            AND table_name = $1
            ORDER BY ordinal_position;
            """
            
            columns = await conn.fetch(columns_query, table_name)
            
            for col in columns:
                nullable = "NULL" if col['is_nullable'] == 'YES' else "NOT NULL"
                default = f"DEFAULT {col['column_default']}" if col['column_default'] else ""
                length_info = ""
                
                if col['character_maximum_length']:
                    length_info = f"({col['character_maximum_length']})"
                elif col['numeric_precision']:
                    if col['numeric_scale']:
                        length_info = f"({col['numeric_precision']}, {col['numeric_scale']})"
                    else:
                        length_info = f"({col['numeric_precision']})"
                
                print(f"   {col['column_name']:<25} {col['data_type']}{length_info:<15} {nullable:<10} {default}")
            
            print()
        
        # 3. Get foreign key relationships
        print("🔗 FOREIGN KEY RELATIONSHIPS:")
        fk_query = """
        SELECT 
            tc.table_name, 
            kcu.column_name, 
            ccu.table_name AS foreign_table_name,
            ccu.column_name AS foreign_column_name,
            tc.constraint_name
        FROM 
            information_schema.table_constraints AS tc 
            JOIN information_schema.key_column_usage AS kcu
              ON tc.constraint_name = kcu.constraint_name
              AND tc.table_schema = kcu.table_schema
            JOIN information_schema.constraint_column_usage AS ccu
              ON ccu.constraint_name = tc.constraint_name
              AND ccu.table_schema = tc.table_schema
        WHERE tc.constraint_type = 'FOREIGN KEY' 
        AND tc.table_schema = 'neon_auth'
        ORDER BY tc.table_name, kcu.column_name;
        """
        
        foreign_keys = await conn.fetch(fk_query)
        for fk in foreign_keys:
            print(f"   {fk['table_name']}.{fk['column_name']} -> {fk['foreign_table_name']}.{fk['foreign_column_name']}")
        
        if not foreign_keys:
            print("   No foreign key relationships found.")
        print()
        
        # 4. Get indexes
        print("📇 INDEXES:")
        index_query = """
        SELECT 
            schemaname,
            tablename,
            indexname,
            indexdef
        FROM pg_indexes 
        WHERE schemaname = 'neon_auth'
        ORDER BY tablename, indexname;
        """
        
        indexes = await conn.fetch(index_query)
        for idx in indexes:
            print(f"   {idx['tablename']}: {idx['indexname']}")
            print(f"      {idx['indexdef']}")
        
        if not indexes:
            print("   No indexes found.")
        
        await conn.close()
        
    except Exception as e:
        print(f"Error inspecting database: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(inspect_neon_auth_schema())