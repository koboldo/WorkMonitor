import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { of } from 'rxjs';
import { WorkTypesComponent } from './work-types.component';
import {
  AlertService,
  AuthenticationService,
  DictService,
  ToolsService,
  WorkTypeService
} from '../_services/index';
import { WorkType } from '../_models/index';
import { SharedTestModule } from '../_testing/shared-test.module';
import {
  createAlertServiceSpy,
  createAuthServiceMock,
  createDictServiceSpy,
  createToolsServiceSpy,
  createWorkTypeServiceSpy
} from '../_testing/service-mocks';

describe('WorkTypesComponent', () => {
  let component: WorkTypesComponent;
  let fixture: ComponentFixture<WorkTypesComponent>;
  let workTypeServiceSpy: jasmine.SpyObj<WorkTypeService>;
  let dictServiceSpy: jasmine.SpyObj<DictService>;
  let toolsServiceSpy: jasmine.SpyObj<ToolsService>;

  beforeEach(waitForAsync(() => {
    workTypeServiceSpy = createWorkTypeServiceSpy();
    dictServiceSpy = createDictServiceSpy();
    toolsServiceSpy = createToolsServiceSpy();

    TestBed.configureTestingModule({
      imports: [SharedTestModule],
      declarations: [WorkTypesComponent],
      providers: [
        { provide: WorkTypeService, useValue: workTypeServiceSpy },
        { provide: DictService, useValue: dictServiceSpy },
        { provide: ToolsService, useValue: toolsServiceSpy },
        { provide: AlertService, useValue: createAlertServiceSpy() },
        { provide: AuthenticationService, useValue: createAuthServiceMock().spy }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkTypesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load work types and dictionaries', () => {
    expect(component).toBeTruthy();
    expect(workTypeServiceSpy.getAllWorkTypes).toHaveBeenCalled();
    expect(dictServiceSpy.getOfficesObs).toHaveBeenCalled();
    expect(component.cols.length).toBeGreaterThan(0);
    expect(component.items.length).toBe(2);
  });

  it('should open edit dialog on double click and save updates', () => {
    const wt = Object.assign(new WorkType(), { id: 1, typeCode: '1.1', officeCode: 'CEN' });
    component.selectedWorkType = wt;

    component.onRowDblclick({});
    expect(component.displayEditDialog).toBeTrue();
    expect(component.newWorkType).toBeFalse();

    workTypeServiceSpy.updateWorkType.and.returnValue(of({ updated: true }));
    component.save();

    expect(workTypeServiceSpy.updateWorkType).toHaveBeenCalledWith(wt);
    expect(component.displayEditDialog).toBeFalse();
  });

  it('should insert STD and HRD variants when adding a new work type', fakeAsync(() => {
    component.items[0].command({});
    expect(component.newWorkType).toBeTrue();
    expect(component.displayEditDialog).toBeTrue();

    component.editedWorkType.typeCode = '9.9';
    component.editedWorkType.officeCode = 'CEN';
    component.complexitySTD = 2;
    component.complexityHRD = 4;

    component.save();
    tick();

    expect(workTypeServiceSpy.addWorkType).toHaveBeenCalledTimes(2);
  }));
});
