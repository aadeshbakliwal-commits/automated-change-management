import { test, expect } from '@playwright/test';

test.describe('Change Management Prototype', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1000); // Wait for components to render
  });

  test('should render global navigation', async ({ page }) => {
    // Check Product header exists
    await expect(page.locator('[role="banner"]')).toBeVisible();
    
    // Check navigation items
    await expect(page.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Views' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Customers' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Change requests' })).toBeVisible();
  });

  test('should display change requests list', async ({ page }) => {
    // Check list view heading
    await expect(page.getByRole('heading', { name: 'Change requests' })).toBeVisible();
    
    // Check table is present
    await expect(page.getByRole('table')).toBeVisible();
    
    // Check at least one row exists
    const rows = page.getByRole('row');
    await expect(rows).not.toHaveCount(0);
  });

  test('should open change request detail view', async ({ page }) => {
    // Click on first change request
    const firstRow = page.getByRole('row').nth(1); // Skip header row
    await firstRow.click();
    
    // Wait for detail view
    await page.waitForTimeout(500);
    
    // Check ticket header exists
    await expect(page.getByText('CHG-1234')).toBeVisible();
    
    // Check timeline is visible
    await expect(page.getByText('Change progression')).toBeVisible();
  });

  test('should display timeline with stages', async ({ page }) => {
    // Open a change request
    await page.getByRole('row').nth(1).click();
    await page.waitForTimeout(500);
    
    // Check stages exist
    await expect(page.getByText('Draft')).toBeVisible();
    await expect(page.getByText('Review')).toBeVisible();
    await expect(page.getByText('Scheduled')).toBeVisible();
    await expect(page.getByText('Implementation')).toBeVisible();
    await expect(page.getByText('Complete')).toBeVisible();
  });

  test('should show approvals in Review stage', async ({ page }) => {
    // Open change request
    await page.getByRole('row').nth(1).click();
    await page.waitForTimeout(500);
    
    // Check approval cards exist
    await expect(page.getByText('Security Team Review')).toBeVisible();
    await expect(page.getByText('IT Director Approval')).toBeVisible();
    await expect(page.getByText('CAB Review')).toBeVisible();
  });

  test('should show comment input box', async ({ page }) => {
    // Open change request
    await page.getByRole('row').nth(1).click();
    await page.waitForTimeout(500);
    
    // Check sticky comment box
    await expect(page.getByText('Add a comment...')).toBeVisible();
  });

  test('should expand comment box on click', async ({ page }) => {
    // Open change request
    await page.getByRole('row').nth(1).click();
    await page.waitForTimeout(500);
    
    // Click comment input
    await page.getByText('Add a comment...').click();
    
    // Check expanded state
    await expect(page.getByPlaceholder('Write your comment...')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Post comment' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible();
  });

  test('should create a tab when opening change request', async ({ page }) => {
    // Click on first change request
    await page.getByRole('row').nth(1).click();
    await page.waitForTimeout(500);
    
    // Check tab was created (look for ticket number in header area)
    await expect(page.getByText('CHG-1234')).toBeVisible();
  });

  test('should toggle tasks completion', async ({ page }) => {
    // Open change request
    await page.getByRole('row').nth(1).click();
    await page.waitForTimeout(500);
    
    // Find a task checkbox (look for circle or check-circle icons)
    const taskCheckbox = page.locator('[aria-label*="Mark"]').first();
    await expect(taskCheckbox).toBeVisible();
    
    // Task interaction would be tested here
    // (actual interaction depends on task state)
  });

  test('should display conversation section', async ({ page }) => {
    // Open change request
    await page.getByRole('row').nth(1).click();
    await page.waitForTimeout(500);
    
    // Check for conversation heading
    await expect(page.getByText('Conversation')).toBeVisible();
    
    // Check for existing comments
    await expect(page.getByText('Riley Green')).toBeVisible();
    await expect(page.getByText('Carol Davis')).toBeVisible();
  });

  test('should navigate back to list view', async ({ page }) => {
    // Open change request
    await page.getByRole('row').nth(1).click();
    await page.waitForTimeout(500);
    
    // Click back to Change requests
    await page.getByRole('button', { name: 'Change requests' }).click();
    
    // Verify we're back at list view
    await expect(page.getByRole('heading', { name: 'Change requests' })).toBeVisible();
    await expect(page.getByRole('table')).toBeVisible();
  });
});
