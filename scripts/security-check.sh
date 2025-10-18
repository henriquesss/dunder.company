#!/bin/bash

# Security Verification Script for Dunder Mifflin Careers Portal
# This script checks for potential security issues in the deployment

echo "🔒 Security Verification for Dunder Mifflin Careers Portal"
echo "========================================================"

# Check 1: Verify .env files are gitignored
echo "📁 Checking .gitignore for environment files..."
if grep -q "\.env\*" .gitignore; then
    echo "✅ .env* files are properly gitignored"
else
    echo "❌ WARNING: .env* files may not be gitignored"
fi

# Check 2: Look for hardcoded secrets in code
echo "🔍 Scanning for potential hardcoded secrets..."
SECRET_PATTERNS=(
    "sk-[a-zA-Z0-9]{48}"
    "eyJ[A-Za-z0-9+/]{20,}={0,2}"
    "AIza[0-9A-Za-z_-]{35}"
    "ya29\.[0-9A-Za-z_-]+"
)

SECRETS_FOUND=false
for pattern in "${SECRET_PATTERNS[@]}"; do
    if grep -r -E "$pattern" src/ --exclude-dir=node_modules 2>/dev/null; then
        SECRETS_FOUND=true
    fi
done

if [ "$SECRETS_FOUND" = false ]; then
    echo "✅ No hardcoded secrets found in source code"
else
    echo "❌ WARNING: Potential hardcoded secrets found!"
fi

# Check 3: Verify environment variable usage
echo "🌍 Checking environment variable usage..."
if grep -q "process\.env\." src/; then
    echo "✅ Environment variables are properly referenced"
else
    echo "❌ WARNING: No environment variable usage found"
fi

# Check 4: Check for NEXT_PUBLIC_ prefix usage
echo "🔓 Checking public environment variables..."
PUBLIC_VARS=$(grep -r "NEXT_PUBLIC_" src/ --include="*.ts" --include="*.tsx" | wc -l)
if [ "$PUBLIC_VARS" -gt 0 ]; then
    echo "✅ Found $PUBLIC_VARS references to public environment variables"
    echo "⚠️  Remember: NEXT_PUBLIC_ variables are exposed to the client"
else
    echo "ℹ️  No NEXT_PUBLIC_ variables found"
fi

# Check 5: Verify Supabase client configuration
echo "🗄️ Checking Supabase client configuration..."
if [ -f "src/lib/supabase.ts" ]; then
    echo "✅ Supabase client configuration found"
    if grep -q "NEXT_PUBLIC_SUPABASE_URL" src/lib/supabase.ts; then
        echo "✅ Supabase URL properly configured"
    else
        echo "❌ WARNING: Supabase URL not found in client config"
    fi
else
    echo "❌ WARNING: Supabase client configuration not found"
fi

# Check 6: Check for API routes security
echo "🛡️ Checking API route security..."
API_ROUTES=$(find src/app/api -name "route.ts" 2>/dev/null | wc -l)
if [ "$API_ROUTES" -gt 0 ]; then
    echo "✅ Found $API_ROUTES API routes"
    if grep -q "supabaseAdmin" src/app/api/*/route.ts 2>/dev/null; then
        echo "✅ Service role key usage detected in API routes"
    else
        echo "⚠️  No service role key usage found in API routes"
    fi
else
    echo "ℹ️  No API routes found"
fi

# Check 7: Verify build process
echo "🏗️ Checking build configuration..."
if [ -f "vercel.json" ]; then
    echo "✅ Vercel configuration found"
else
    echo "⚠️  No vercel.json found - using defaults"
fi

if [ -f "next.config.ts" ] || [ -f "next.config.js" ]; then
    echo "✅ Next.js configuration found"
else
    echo "⚠️  No Next.js configuration found"
fi

echo ""
echo "🔒 Security Verification Complete!"
echo "=================================="
echo ""
echo "📋 Next Steps:"
echo "1. Review any warnings above"
echo "2. Ensure all secrets are in environment variables"
echo "3. Test deployment in preview environment"
echo "4. Verify no secrets are exposed in client bundle"
echo ""
echo "🚀 Ready for deployment!"
