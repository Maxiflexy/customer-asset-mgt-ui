export class StringUtil {
  public static toUrlString(obj: any): string {
    let urlString = '';
    let prop: keyof any;
    for (prop in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, prop)) {
        if (obj[prop] != null && obj[prop].constructor === Array) {
          const keys = Object.values(prop);
          keys.forEach((i: any) => {
            urlString += `${String(prop)}=${i}&`;
          });
        } else {
          if (obj[prop] != null) {
            urlString += prop + '=' + obj[prop] + '&';
          }
        }
      }
    }
    return urlString.substr(0, urlString.length - 1);
  }

  public static hasErrors(error: any) {
    return Boolean(
      error &&
      Object.prototype.hasOwnProperty.call(error, 'errors') &&
      error['errors'] &&
      error['errors'].length > 0 &&
      error['errors'][0].message,
    );
  }

  public static getErrorMessage(
    error: any,
    defaultMessage: string = 'Unable to complete request.',
  ): string {
    if (error?.status == 401) {
      return 'Session Expired, Please Log back in to continue';
    }
    if (this.hasErrors(error)) {
      return error.errors[0].message || 'An error occured';
    } else {
      return defaultMessage;
    }
  }

  private static isErrorUserFriendly(err: string) {
    const exceptions = ErrorExceptions;
    const hasException = exceptions.filter((ex) => err.toLowerCase().indexOf(ex) !== -1);

    if (hasException && hasException.length > 0) {
      return false;
    } else {
      return true;
    }
  }

  public static isValidString(val: any): boolean {
    return val != null && val !== undefined && val !== 'undefined' && val.toString().length > 0;
  }

  public static isValidStrings(...values: string[]): boolean {
    let isValid = true;
    if (values.length > 0) {
      for (let i = 0; i < values.length; i++) {
        if (!StringUtil.isValidString(values[i])) {
          isValid = false;
          break;
        }
      }
    } else {
      isValid = false;
    }

    return isValid;
  }

  public static randomStrings() {
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const charactersLength = characters.length;
    for (let i = 0; i < 8; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }

  /**
   * This enhances the supplied object with methods in this class. This enables you to use
   * the methods in your component's html without referencing the StringHelper.
   * @param obj Object to be decorated, expecting a component.
   */
  public static decorate(obj: any) {
    const methodKeys = Object.keys(this);
    methodKeys.forEach((method) => {
      if (method !== 'decorate' && !Object.prototype.hasOwnProperty.call(obj, method)) {
        obj[method] = this[method as keyof typeof StringUtil];
      }
    });
  }

  public static formatConcatenatedString(concatString: string): string {
    let formattedString = '';
    if (concatString) {
      concatString.split('_').forEach((word) => {
        const lowerCaseString: string = word.toLowerCase();
        formattedString += lowerCaseString.charAt(0).toUpperCase() + lowerCaseString.slice(1) + ' ';
      });
    }
    return formattedString;
  }

  public static fetchTypeByValue(sortData: any, value: string, key: string = 'name') {
    if (!sortData || !Array.isArray(sortData)) {
      return null;
    }

    const data = sortData.find((e: any) => e && e[key] === value);

    return data || null;
  }

  public static toTitleCase(str: string): string {
    if (str) {
      return str
        .toLowerCase()
        .split(' ')
        .map(function (word) {
          return word.charAt(0).toUpperCase() + word.slice(1);
        })
        .join(' ');
    }
    return str;
  }

  public static decodeJWT(token: string) {
    const base64Url = token.split('.')[1];
    if (base64Url) {
      const base64 = base64Url.replace('-', '+').replace('_', '/');
      return JSON.parse(window.atob(base64));
    } else {
      return undefined;
    }
  }

  public static queryStringToJSON(qs: string) {
    qs = qs || location.search.slice(1);

    const pairs = qs.split('&');
    const result: any = {};
    pairs.forEach(function (p) {
      const pair = p.split('=');
      const key = pair[0];
      const value = decodeURIComponent(pair[1] || '');

      if (result[key]) {
        if (Object.prototype.toString.call(result[key]) === '[object Array]') {
          result[key].push(value);
        } else {
          result[key] = [result[key], value];
        }
      } else {
        result[key] = value;
      }
    });

    return JSON.parse(JSON.stringify(result));
  }

  public static removeUnderScore(value: string) {
    if (value) {
      return value.replace(/_/gi, ' ');
    }
    return value;
  }

  public static humanize(value: string) {
    return value.charAt(0) + value.slice(1).toLowerCase().replace(/_/g, ' ');
  }
}

export const ErrorExceptions = [
  'exception',
  'null',
  'springboot',
  'exceptions',
  'resultset',
  'sql',
  'hibernate',
];
