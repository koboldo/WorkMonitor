import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { ToastMessageOptions, MessageService } from 'primeng/api';
import { AlertComponent } from './alert.component';
import { AlertService, AuthenticationService } from '../_services/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createAlertServiceSpy,
  createAuthServiceMock
} from '../_testing/service-mocks';

describe('AlertComponent', () => {
  let component: AlertComponent;
  let fixture: ComponentFixture<AlertComponent>;
  let messageSubject: Subject<ToastMessageOptions>;
  let alertServiceSpy: jasmine.SpyObj<AlertService>;
  let authMock: ReturnType<typeof createAuthServiceMock>;
  let messageService: MessageService;

  beforeEach(waitForAsync(() => {
    messageSubject = new Subject<ToastMessageOptions>();
    alertServiceSpy = createAlertServiceSpy();
    alertServiceSpy.getMessage.and.returnValue(messageSubject.asObservable());
    authMock = createAuthServiceMock();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [AlertComponent],
      providers: [
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: AuthenticationService, useValue: authMock.spy },
        MessageService
      ]
    }).compileComponents();

    messageService = TestBed.inject(MessageService);
    spyOn(messageService, 'add').and.callThrough();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AlertComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should push incoming alert messages to PrimeNG MessageService', () => {
    const msg: ToastMessageOptions = { severity: 'info', summary: 'Info', detail: 'Hello' };
    messageSubject.next(msg);

    expect(component.lastMessage.length).toBe(1);
    expect(msg.life).toBe(10000);
    expect(messageService.add).toHaveBeenCalledWith(msg);
  });

  it('should clear messages on undefined message or clean()', () => {
    messageSubject.next({ severity: 'warn', detail: 'Warn' });
    expect(component.lastMessage.length).toBe(1);

    messageSubject.next(undefined);
    expect(component.lastMessage).toEqual([]);
  });
});
