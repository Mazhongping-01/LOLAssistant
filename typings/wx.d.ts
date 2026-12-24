// Minimal WeChat Mini Program ambient typings for strict zero-dependency TypeScript checking

declare namespace WechatMiniprogram {
  type IAnyObject = Record<string, any>;

  interface GeneralCallbackResult {
    errMsg: string;
  }

  interface TouchEvent<T = IAnyObject> {
    type: string;
    timeStamp: number;
    target: { id: string; dataset: T };
    currentTarget: { id: string; dataset: T };
    detail: any;
  }

  interface CustomEvent<D = IAnyObject, T = IAnyObject> {
    type: string;
    timeStamp: number;
    target: { id: string; dataset: T };
    currentTarget: { id: string; dataset: T };
    detail: D;
  }

  interface InputEvent<T = IAnyObject> {
    detail: { value: string; cursor?: number };
    currentTarget: { dataset: T };
  }

  interface CloudCallFunctionResult<T = any> {
    result: T;
    errMsg: string;
    requestID?: string;
  }

  interface CloudCollection {
    where(condition: IAnyObject): CloudCollection;
    orderBy(fieldPath: string, order: 'asc' | 'desc'): CloudCollection;
    limit(value: number): CloudCollection;
    skip(value: number): CloudCollection;
    doc(id: string): {
      get(): Promise<{ data: any }>;
      set(options: { data: IAnyObject }): Promise<any>;
      update(options: { data: IAnyObject }): Promise<any>;
      remove(): Promise<any>;
    };
    get(): Promise<{ data: any[] }>;
    add(options: { data: IAnyObject }): Promise<{ _id: string }>;
    count(): Promise<{ total: number }>;
  }

  interface CloudDatabase {
    collection(name: string): CloudCollection;
    serverDate(options?: { offset?: number }): any;
  }

  interface Cloud {
    init(options: { env?: string; traceUser?: boolean }): void;
    database(options?: { env?: string }): CloudDatabase;
    callFunction<T = any>(options: {
      name: string;
      data?: IAnyObject;
    }): Promise<CloudCallFunctionResult<T>>;
  }

  interface CameraContext {
    takePhoto(options: {
      quality?: 'high' | 'normal' | 'low';
      success?: (res: { tempImagePath: string }) => void;
      fail?: (err: any) => void;
    }): void;
  }

  interface SelectorQuery {
    select(selector: string): {
      fields(
        fields: { node?: boolean; size?: boolean },
        callback?: (res: any) => void
      ): SelectorQuery;
    };
    exec(callback?: (res: any[]) => void): void;
  }

  interface FileSystemManager {
    readFileSync(filePath: string, encoding?: string): string | ArrayBuffer;
  }

  interface Wx {
    cloud?: Cloud;
    getStorageSync<T = any>(key: string): T;
    setStorageSync(key: string, data: any): void;
    removeStorageSync(key: string): void;
    navigateTo(options: { url: string; fail?: (err: any) => void }): void;
    switchTab(options: { url: string; fail?: (err: any) => void }): void;
    navigateBack(options?: { delta?: number }): void;
    showToast(options: {
      title: string;
      icon?: 'success' | 'error' | 'loading' | 'none';
      duration?: number;
      mask?: boolean;
    }): void;
    showLoading(options: { title: string; mask?: boolean }): void;
    hideLoading(): void;
    showModal(options: {
      title: string;
      content: string;
      showCancel?: boolean;
      confirmText?: string;
      cancelText?: string;
      confirmColor?: string;
      success?: (res: { confirm: boolean; cancel: boolean }) => void;
    }): void;
    setNavigationBarTitle(options: { title: string }): void;
    stopPullDownRefresh(): void;
    vibrateShort?(options?: { type?: 'heavy' | 'medium' | 'light' }): void;
    getImageInfo?(options: {
      src: string;
      success?: (res: { width: number; height: number; path: string; type?: string }) => void;
      fail?: (err: any) => void;
    }): void;
    chooseMedia?(options: {
      count?: number;
      mediaType?: Array<'image' | 'video'>;
      sourceType?: Array<'album' | 'camera'>;
      sizeType?: Array<'original' | 'compressed'>;
      success?: (res: { tempFiles: Array<{ tempFilePath: string; size: number }> }) => void;
      fail?: (err: any) => void;
    }): void;
    createCameraContext?(): CameraContext;
    createSelectorQuery?(): SelectorQuery;
    getFileSystemManager?(): FileSystemManager;
    canvasToTempFilePath?(options: {
      canvas?: any;
      fileType?: 'jpg' | 'png';
      quality?: number;
      success?: (res: { tempFilePath: string }) => void;
      fail?: (err: any) => void;
    }): void;
    saveImageToPhotosAlbum?(options: {
      filePath: string;
      success?: () => void;
      fail?: (err: any) => void;
    }): void;
    setClipboardData?(options: {
      data: string;
      success?: () => void;
      fail?: (err: any) => void;
    }): void;
  }

  interface AppInstance<T = IAnyObject> {
    globalData: T;
  }

  interface AppOptions<T = IAnyObject> {
    globalData?: T;
    onLaunch?(options?: IAnyObject): void;
    onShow?(options?: IAnyObject): void;
    onHide?(): void;
    [key: string]: any;
  }

  interface PageInstance<D extends IAnyObject = IAnyObject> {
    data: D;
    setData(data: Partial<D> & Record<string, any>, callback?: () => void): void;
  }

  interface PageOptions<D extends IAnyObject = IAnyObject> {
    data?: D;
    onLoad?(query: Record<string, string | undefined>): void;
    onShow?(): void;
    onReady?(): void;
    onHide?(): void;
    onUnload?(): void;
    onPullDownRefresh?(): void;
    onReachBottom?(): void;
    onShareAppMessage?(): { title: string; path: string; imageUrl?: string };
    [key: string]: any;
  }

  interface ComponentPropertyOption {
    type: any;
    value?: any;
    observer?: string | ((newVal: any, oldVal: any) => void);
  }

  interface ComponentInstance<D extends IAnyObject = IAnyObject> {
    data: D;
    properties: IAnyObject;
    setData(data: Partial<D> & Record<string, any>, callback?: () => void): void;
    triggerEvent(name: string, detail?: any, options?: IAnyObject): void;
  }

  interface ComponentOptions<
    D extends IAnyObject = IAnyObject,
    M extends IAnyObject = IAnyObject
  > {
    options?: {
      multipleSlots?: boolean;
      styleIsolation?: 'isolated' | 'apply-shared' | 'shared';
      addGlobalClass?: boolean;
    };
    properties?: Record<string, ComponentPropertyOption | any>;
    data?: D;
    observers?: Record<string, (this: ComponentInstance<D> & M, ...args: any[]) => void>;
    lifetimes?: {
      attached?(this: ComponentInstance<D> & M): void;
      ready?(this: ComponentInstance<D> & M): void;
      detached?(this: ComponentInstance<D> & M): void;
    };
    pageLifetimes?: {
      show?(this: ComponentInstance<D> & M): void;
      hide?(this: ComponentInstance<D> & M): void;
    };
    methods?: M & ThisType<ComponentInstance<D> & M>;
  }
}

declare const wx: WechatMiniprogram.Wx;
declare function App<T extends WechatMiniprogram.IAnyObject = WechatMiniprogram.IAnyObject>(
  options: WechatMiniprogram.AppOptions<T> & ThisType<WechatMiniprogram.AppInstance<T> & WechatMiniprogram.AppOptions<T>>
): void;
declare function getApp<T extends WechatMiniprogram.IAnyObject = WechatMiniprogram.IAnyObject>(): WechatMiniprogram.AppInstance<T>;
declare function Page<D extends WechatMiniprogram.IAnyObject = WechatMiniprogram.IAnyObject>(
  options: WechatMiniprogram.PageOptions<D> & ThisType<WechatMiniprogram.PageInstance<D> & Record<string, any>>
): void;
declare function Component<
  D extends WechatMiniprogram.IAnyObject = WechatMiniprogram.IAnyObject,
  M extends WechatMiniprogram.IAnyObject = WechatMiniprogram.IAnyObject
>(
  options: WechatMiniprogram.ComponentOptions<D, M> & ThisType<WechatMiniprogram.ComponentInstance<D> & M>
): void;
