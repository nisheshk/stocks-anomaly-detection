"""
Script to set up admin users in the Neon Auth database.
Run this script to grant admin privileges to specific users.
"""

import asyncio
import sys
from sqlalchemy import select, update
from src.db.session import create_auth_session
from src.db.models.neon_auth_models import User

async def setup_admin_user(email: str):
    """
    Set a user's role to 'admin' in the database.
    """
    try:
        session = await create_auth_session()
        
        # Find user by email
        stmt = select(User).where(User.email == email)
        result = await session.execute(stmt)
        user = result.scalar_one_or_none()
        
        if not user:
            print(f"❌ User with email '{email}' not found")
            print("   User must sign up first before being granted admin privileges")
            return False
        
        # Update user role to admin
        update_stmt = update(User).where(User.email == email).values(role='admin')
        await session.execute(update_stmt)
        await session.commit()
        
        print(f"✅ Successfully granted admin privileges to {email}")
        print(f"   User ID: {user.id}")
        print(f"   Name: {user.name}")
        return True
        
    except Exception as e:
        print(f"❌ Error setting up admin user: {e}")
        if 'session' in locals():
            await session.rollback()
        return False
    finally:
        if 'session' in locals():
            await session.close()

async def list_admin_users():
    """
    List all users with admin role.
    """
    try:
        session = await create_auth_session()
        
        # Find all admin users
        stmt = select(User).where(User.role == 'admin')
        result = await session.execute(stmt)
        admin_users = result.scalars().all()
        
        if not admin_users:
            print("📝 No admin users found")
        else:
            print("👑 Current Admin Users:")
            for user in admin_users:
                print(f"   • {user.name} ({user.email}) - ID: {user.id}")
        
        return admin_users
        
    except Exception as e:
        print(f"❌ Error listing admin users: {e}")
        return []
    finally:
        if 'session' in locals():
            await session.close()

async def main():
    """
    Main function to handle command line arguments.
    """
    if len(sys.argv) < 2:
        print("🔧 Neon Auth Admin Setup")
        print("Usage:")
        print("  python setup_admin.py <email>        # Make user admin")
        print("  python setup_admin.py list           # List admin users")
        print()
        print("Examples:")
        print("  python setup_admin.py admin@company.com")
        print("  python setup_admin.py list")
        return
    
    command = sys.argv[1].lower()
    
    if command == "list":
        await list_admin_users()
    else:
        # Treat as email
        email = command
        if "@" not in email:
            print("❌ Invalid email format")
            return
        
        print(f"🔧 Setting up admin privileges for: {email}")
        success = await setup_admin_user(email)
        
        if success:
            print("\n👑 Admin setup complete!")
            print("The user can now access the admin dashboard at /admin")
        else:
            print("\n❌ Admin setup failed!")
            print("Make sure the user has signed up first")

if __name__ == "__main__":
    asyncio.run(main())