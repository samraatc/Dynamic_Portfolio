// utils/fileHelper.js
import { promises as fs } from 'fs';
import path from 'path';

/**
 * Delete a file from the filesystem
 * @param {string} filePath - Path to the file to delete
 * @returns {Promise<boolean>} - Success status
 */
export const deleteFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
    console.log(`File deleted successfully: ${filePath}`);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.log(`File not found, skipping deletion: ${filePath}`);
      return true; // File doesn't exist, consider it successful
    }
    console.error(`Error deleting file ${filePath}:`, error.message);
    return false;
  }
};

/**
 * Check if file exists
 * @param {string} filePath - Path to check
 * @returns {Promise<boolean>} - File exists status
 */
export const fileExists = async (filePath) => {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
};

/**
 * Get file stats
 * @param {string} filePath - Path to the file
 * @returns {Promise<Object|null>} - File stats or null if error
 */
export const getFileStats = async (filePath) => {
  try {
    const stats = await fs.stat(filePath);
    return {
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
      isFile: stats.isFile(),
      isDirectory: stats.isDirectory()
    };
  } catch (error) {
    console.error(`Error getting file stats for ${filePath}:`, error.message);
    return null;
  }
};

// Default export
export default {
  deleteFile,
  fileExists,
  getFileStats
};
