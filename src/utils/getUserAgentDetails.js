/**
 * Extracts device and OS information from user agent string
 * @returns {string} Formatted string in "{model} / {osVersion} / {appVersion}" format
 */
export const getUserAgentDetails = () => {
    try {
      const ua = navigator.userAgent || '';
      const appVersion = process.env.REACT_APP_VERSION || 'OFTV 3.0.3';
      
      // Common device patterns
      const devicePatterns = {
        androidTV: /Android TV|ADT-1|SHIELD/i,
        appleTV: /AppleTV|TVOS/i,
        roku: /Roku|DVP/i,
        fireTV: /AFT[AB][A-Za-z]{2}|AFTS/i,
        samsungTV: /SMART-TV|SamsungBrowser/i,
        lgTV: /webOS|LG Browser|LGTV/i
      };
  
      // Detect device type
      let deviceModel = '';
      let osVersion = '';
  
      // Check for specific TV devices first
      for (const [type, pattern] of Object.entries(devicePatterns)) {
        if (pattern.test(ua)) {
          deviceModel = type.replace(/([A-Z])/g, ' $1').trim(); // Convert camelCase to words
          break;
        }
      }
  
      // Fallback to generic parsing if no specific TV detected
      if (!deviceModel) {
        const modelMatch = ua.match(/\(([^)]+)\)/);
        if (modelMatch?.[1]) {
          const parts = modelMatch[1].split(';').map(p => p.trim());
          
          // Find OS version (Android, iOS, etc)
          const osPart = parts.find(p => 
            p.includes('Android') || 
            p.includes('iPhone OS') ||
            p.includes('Windows')
          );
          
          // Find device model
          const modelPart = parts.find(p =>
            /[A-Z]{2,}-[A-Z0-9]+/.test(p) || // Model numbers like SM-G950F
            /(TV|MSTV|SmartTV)/i.test(p)
          );
  
          if (osPart) {
            osVersion = osPart.replace(/(Android|iPhone OS|Windows) ?/, '');
          }
          if (modelPart) {
            deviceModel = modelPart;
          }
        }
      }
  
      // Default values if not detected
      deviceModel = deviceModel||" ";
      osVersion = osVersion||" " ;
  
      return `${deviceModel} / ${osVersion} / ${appVersion}`;
      
    } catch (error) {
      console.error('Error parsing user agent:', error);
      return ` /  / ${process.env.REACT_APP_VERSION || 'OFTV 3.0.3'}`;
    }
  };