import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { WoComponent } from './wo.component';
import {
  AlertService,
  AuthenticationService,
  DictService,
  RelatedItemService,
  ToolsService,
  UserService,
  WOService,
  WorkTypeService
} from '../_services/index';
import { ExportService } from '../_services/export.service';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  GroupAssignmentWoStubComponent,
  GroupStatusChangeStubComponent,
  StatusDetailsStubComponent,
  WoDetailsStubComponent
} from '../_testing/child-stubs';
import {
  createAlertServiceSpy,
  createAuthServiceMock,
  createDictServiceSpy,
  createExportServiceSpy,
  createMockOrder,
  createMockRelatedItem,
  createMockUser,
  createRelatedItemServiceSpy,
  createToolsServiceSpy,
  createUserServiceSpy,
  createWOServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('WoComponent', () => {
  let component: WoComponent;
  let fixture: ComponentFixture<WoComponent>;
  let woServiceSpy: jasmine.SpyObj<WOService>;
  let itemServiceSpy: jasmine.SpyObj<RelatedItemService>;
  let exportServiceSpy: jasmine.SpyObj<ExportService>;

  beforeEach(waitForAsync(() => {
    woServiceSpy = createWOServiceSpy();
    itemServiceSpy = createRelatedItemServiceSpy();
    exportServiceSpy = createExportServiceSpy();

    woServiceSpy.getOrdersByDates.and.returnValue(of([
      createMockOrder({ id: 1, workNo: 'WO-1', statusCode: 'OP', ventureId: 10 }),
      createMockOrder({ id: 2, workNo: 'WO-2', statusCode: 'CA' }),
      createMockOrder({ id: 3, workNo: 'WO-3', statusCode: 'SU' }),
      createMockOrder({ id: 4, workNo: 'WO-4', statusCode: 'TR' })
    ]));
    itemServiceSpy.getAllItems.and.returnValue(of([
      createMockRelatedItem({ id: 1, itemNo: 'ST-001' }),
      createMockRelatedItem({ id: 2, itemNo: 'ST-002' })
    ]));

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [
        WoComponent,
        GroupAssignmentWoStubComponent,
        GroupStatusChangeStubComponent,
        StatusDetailsStubComponent,
        WoDetailsStubComponent
      ],
      providers: [
        { provide: WOService, useValue: woServiceSpy },
        { provide: UserService, useValue: createUserServiceSpy() },
        { provide: RelatedItemService, useValue: itemServiceSpy },
        { provide: WorkTypeService, useValue: createWorkTypeServiceSpy() },
        { provide: DictService, useValue: createDictServiceSpy() },
        { provide: AlertService, useValue: createAlertServiceSpy() },
        { provide: AuthenticationService, useValue: createAuthServiceMock(createMockUser({ roleCode: ['OP'] })).spy },
        { provide: ToolsService, useValue: createToolsServiceSpy() },
        { provide: ExportService, useValue: exportServiceSpy }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create, enable OP context actions, and exclude CA/SU/TR orders', () => {
    expect(component).toBeTruthy();
    expect(component.orders.length).toBe(1);
    expect(component.orders[0].workNo).toBe('WO-1');
    expect(component.items.every(i => i.disabled === false)).toBeTrue();
  });

  it('should suggest matching related items and open dialogs', () => {
    component.suggestRelatedItem({ query: '002' });
    expect(component.suggestedRelatedItems.length).toBe(1);
    expect(component.suggestedRelatedItems[0].itemNo).toBe('ST-002');

    component.showChangeStatusDialog();
    expect(component.displayChangeStatusDialog).toBeTrue();

    component.showAssignmentDialog();
    expect(component.displayAssignmentDialog).toBeTrue();

    component.onClose(false);
    expect(component.displayChangeStatusDialog).toBeFalse();
    expect(component.displayAssignmentDialog).toBeFalse();
  });

  it('should delegate CSV export', () => {
    component.customExportCsv({} as any);
    expect(exportServiceSpy.exportCsvWithPipe).toHaveBeenCalledWith({} as any, ['complexity', 'price']);
  });
});
